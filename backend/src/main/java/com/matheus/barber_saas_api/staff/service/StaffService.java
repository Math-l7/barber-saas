package com.matheus.barber_saas_api.staff.service;

import com.amazonaws.services.s3.AmazonS3;
import java.io.IOException;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.matheus.barber_saas_api.appointment.repository.AppointmentRepository;
import com.matheus.barber_saas_api.business.model.Business;
import com.matheus.barber_saas_api.business.model.BusinessWorkingHours;
import com.matheus.barber_saas_api.business.repository.BusinessRepository;
import com.matheus.barber_saas_api.business.repository.BusinessWorkingHoursRepository;
import com.matheus.barber_saas_api.cloud.S3Service;
import com.matheus.barber_saas_api.exceptions.BusinessException;
import com.matheus.barber_saas_api.exceptions.ResourceNotFoundException;
import com.matheus.barber_saas_api.staff.dto.StaffInputDTO;
import com.matheus.barber_saas_api.staff.dto.StaffReturnDTO;
import com.matheus.barber_saas_api.staff.dto.StaffUpdateDTO;
import com.matheus.barber_saas_api.staff.model.Staff;
import com.matheus.barber_saas_api.staff.model.StaffWorkingHours;
import com.matheus.barber_saas_api.staff.repository.StaffRepository;
import com.matheus.barber_saas_api.staff.repository.StaffWorkingHoursRepository;
import com.matheus.barber_saas_api.user.model.User;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class StaffService {

    private final AmazonS3 amazonS3;
    private final StaffRepository staffRepository;
    private final StaffWorkingHoursService staffWorkingHoursService;
    private final StaffWorkingHoursRepository staffWorkingHoursRepository;
    private final S3Service s3Service;
    private final BusinessRepository businessRepository;
    private final BusinessWorkingHoursRepository businessWorkingHoursRepository;
    private final AppointmentRepository appointmentRepository;

    public StaffReturnDTO toDTO(Staff staff) {
        String photoUrl = null;
        if (staff.getPhotoKey() != null) {
            photoUrl = s3Service.generatePresignedUrl(staff.getPhotoKey());
        }

        return new StaffReturnDTO(
                staff.getId(),
                staff.getName(),
                staff.getPhone(),
                staff.isActive(),
                staff.getBusiness().getId(),
                photoUrl);
    }

    public StaffReturnDTO createStaff(StaffInputDTO input, UUID businessId, MultipartFile staffPhoto)
            throws IOException {
        if (staffRepository.existsByNameAndBusinessId(input.getName(), businessId)) {
            throw new BusinessException("Funcionário já cadastrado com esse nome.");
        }

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        if (!business.isActive()) {
            throw new BusinessException("Business inativo. Não é possível cadastrar funcionários.");
        }

        List<BusinessWorkingHours> businessHours = businessWorkingHoursRepository.findByBusinessId(businessId);
        if (businessHours.size() != 7) {
            throw new BusinessException("Business possui horários inconsistentes.");
        }

        Staff staff = new Staff(input.getName(), input.getPhone(), business);
        staff.setActive(true);
        staffRepository.save(staff);

        if (staffPhoto != null && !staffPhoto.isEmpty()) {
            String photoKey = s3Service.uploadStaffPhoto(staffPhoto, staff.getId().toString());
            staff.setPhotoKey(photoKey);
            staffRepository.save(staff);
        }

        staffWorkingHoursService.launchStaffWorkingHours(staff);
        return toDTO(staff);
    }

    public StaffReturnDTO findStaffById(UUID id, UUID businessId) {
        Staff staff = staffRepository
                .findByIdAndBusinessId(id, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Staff não encontrado."));
        return toDTO(staff);
    }

    public List<StaffReturnDTO> findStaffsByBusinessId(UUID businessId) {
        return staffRepository.findByBusinessId(businessId).stream().map(s -> toDTO(s)).toList();
    }

    public List<StaffReturnDTO> findByBusinessIdAndActiveTrue(UUID businessId) {
        return staffRepository.findByBusinessIdAndActiveTrue(businessId).stream().map(s -> toDTO(s)).toList();
    }

    public StaffReturnDTO updateStaff(StaffUpdateDTO input, UUID staffId, Business business) {

        Staff staff = staffRepository
                .findByIdAndBusinessId(staffId, business.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff não encontrado."));

        if (input.getName() != null) {
            staff.setName(input.getName());
        }

        if (input.getPhone() != null) {
            staff.setPhone(input.getPhone());
        }

        if (input.getActive() != null) {
            staff.setActive(input.getActive());
        }

        staffRepository.save(staff);
        return toDTO(staff);
    }

    public StaffReturnDTO updateStaffPhoto(MultipartFile staffPhoto, UUID staffId, UUID businessId)
            throws IOException {
        Staff staff = staffRepository
                .findByIdAndBusinessId(staffId, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Staff não encontrado."));

        if (staffPhoto == null || staffPhoto.isEmpty()) {
            s3Service.deletePhoto(staff.getPhotoKey());
            staff.setPhotoKey(null);
        } else {
            String photoKey = s3Service.uploadStaffPhoto(staffPhoto, staff.getId().toString());
            staff.setPhotoKey(photoKey);
        }

        staffRepository.save(staff);
        return toDTO(staff);
    }

    public void activateStaff(UUID staffId, Business business) {

        Staff staff = staffRepository
                .findByIdAndBusinessId(staffId, business.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff não encontrado."));

        staff.setActive(true);
        staffRepository.save(staff);
    }

    public void deactivateStaff(UUID staffId, Business business) {
        Staff staff = staffRepository
                .findByIdAndBusinessId(staffId, business.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff não encontrado."));

        staff.setActive(false);
        staffRepository.save(staff);
    }

    public void deleteStaff(UUID staffId, UUID businessId, User user) {

        Business business = businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business não encontrado."));

        if (!business.isActive()) {
            throw new BusinessException("Business desativado.");
        }

        if (appointmentRepository.existsByBusinessIdAndStaffId(businessId, staffId)) {
            throw new BusinessException("Não é possível deletar um serviço que possui agendamentos.");
        }

        Staff staff = staffRepository
                .findByIdAndBusinessId(staffId, business.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Staff não encontrado."));

        List<StaffWorkingHours> staffWorkingHours = staffWorkingHoursService.getStaffWorkingHoursByIdInterm(businessId, staffId, user);

        staffWorkingHoursRepository.deleteAll(staffWorkingHours);
        staffRepository.delete(staff);
    }

}
