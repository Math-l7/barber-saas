package com.matheus.barber_saas_api.cloud;

import java.io.IOException;
import java.util.Date;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.amazonaws.HttpMethod;
import com.amazonaws.services.s3.AmazonS3;
import com.amazonaws.services.s3.model.GeneratePresignedUrlRequest;
import com.amazonaws.services.s3.model.ObjectMetadata;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class S3Service {

    private final AmazonS3 amazonS3;

    @Value("${aws.bucket-name}")
    private String bucketName;

    // O banco armazena a chave; a URL pré-assinada é gerada sob demanda.
    public String uploadStaffPhoto(MultipartFile photo, String staffId) throws IOException {
        String photoKey = "staff/" + staffId + "/" + photo.getOriginalFilename();

        ObjectMetadata metadata = new ObjectMetadata();
        metadata.setContentLength(photo.getSize());
        metadata.setContentType(photo.getContentType());

        amazonS3.putObject(bucketName, photoKey, photo.getInputStream(), metadata);

        return photoKey;
    }

    public void deletePhoto(String photoKey) {
        if (photoKey == null || photoKey.isEmpty())
            return;
        amazonS3.deleteObject(bucketName, photoKey);
    }

    // A URL pré-assinada expira em 15 minutos.
    public String generatePresignedUrl(String key) {
        Date expiration = new Date(System.currentTimeMillis() + 1000 * 60 * 15);
        GeneratePresignedUrlRequest request = new GeneratePresignedUrlRequest(bucketName, key)
                .withMethod(HttpMethod.GET)
                .withExpiration(expiration);
        return amazonS3.generatePresignedUrl(request).toString();
    }
}
