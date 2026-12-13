package com.justlocal.api;

import jakarta.persistence.*;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.time.LocalDateTime;
import java.util.*;

@SpringBootApplication
@EnableJpaRepositories(basePackageClasses = JustLocalApplication.class)
public class JustLocalApplication {

    public static void main(String[] args) {
        SpringApplication.run(JustLocalApplication.class, args);
    }

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        .allowedOrigins("*")
                        .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                        .allowedHeaders("*");
            }
        };
    }

    @Entity
    @Table(name = "users")
    public static class AppUser {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private String fullName;
        private String phone;
        private String email;
        private String passwordHash;
        private String role;
        private String address;
        private String pharmacyName;
        private String licenseId;
        private String vehicleNo;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getFullName() {
            return fullName;
        }

        public void setFullName(String fullName) {
            this.fullName = fullName;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPasswordHash() {
            return passwordHash;
        }

        public void setPasswordHash(String passwordHash) {
            this.passwordHash = passwordHash;
        }

        public String getRole() {
            return role;
        }

        public void setRole(String role) {
            this.role = role;
        }

        public String getAddress() {
            return address;
        }

        public void setAddress(String address) {
            this.address = address;
        }

        public String getPharmacyName() {
            return pharmacyName;
        }

        public void setPharmacyName(String pharmacyName) {
            this.pharmacyName = pharmacyName;
        }

        public String getLicenseId() {
            return licenseId;
        }

        public void setLicenseId(String licenseId) {
            this.licenseId = licenseId;
        }

        public String getVehicleNo() {
            return vehicleNo;
        }

        public void setVehicleNo(String vehicleNo) {
            this.vehicleNo = vehicleNo;
        }
    }

    @Entity
    @Table(name = "medicine_requests")
    public static class MedicineRequest {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private String patientName;
        private String patientPhone;
        private String deliveryAddress;
        @Column(length = 1000)
        private String itemsSummary;
        @Column(length = 1000)
        private String ocrSummary;
        private Boolean prescriptionConsent;
        private String status = "PENDING_QUOTES";
        private LocalDateTime createdAt = LocalDateTime.now();

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getPatientName() {
            return patientName;
        }

        public void setPatientName(String patientName) {
            this.patientName = patientName;
        }

        public String getPatientPhone() {
            return patientPhone;
        }

        public void setPatientPhone(String patientPhone) {
            this.patientPhone = patientPhone;
        }

        public String getDeliveryAddress() {
            return deliveryAddress;
        }

        public void setDeliveryAddress(String deliveryAddress) {
            this.deliveryAddress = deliveryAddress;
        }

        public String getItemsSummary() {
            return itemsSummary;
        }

        public void setItemsSummary(String itemsSummary) {
            this.itemsSummary = itemsSummary;
        }

        public String getOcrSummary() {
            return ocrSummary;
        }

        public void setOcrSummary(String ocrSummary) {
            this.ocrSummary = ocrSummary;
        }

        public Boolean getPrescriptionConsent() {
            return prescriptionConsent;
        }

        public void setPrescriptionConsent(Boolean prescriptionConsent) {
            this.prescriptionConsent = prescriptionConsent;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public LocalDateTime getCreatedAt() {
            return createdAt;
        }
    }

    @Entity
    @Table(name = "pharmacy_offers")
    public static class PharmacyOffer {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long requestId;
        private String pharmacyName;
        private String licenseId;
        private Double totalPrice;
        private Integer etaMinutes;
        private String notes;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public Long getRequestId() {
            return requestId;
        }

        public void setRequestId(Long requestId) {
            this.requestId = requestId;
        }

        public String getPharmacyName() {
            return pharmacyName;
        }

        public void setPharmacyName(String pharmacyName) {
            this.pharmacyName = pharmacyName;
        }

        public String getLicenseId() {
            return licenseId;
        }

        public void setLicenseId(String licenseId) {
            this.licenseId = licenseId;
        }

        public Double getTotalPrice() {
            return totalPrice;
        }

        public void setTotalPrice(Double totalPrice) {
            this.totalPrice = totalPrice;
        }

        public Integer getEtaMinutes() {
            return etaMinutes;
        }

        public void setEtaMinutes(Integer etaMinutes) {
            this.etaMinutes = etaMinutes;
        }

        public String getNotes() {
            return notes;
        }

        public void setNotes(String notes) {
            this.notes = notes;
        }
    }

    @Entity
    @Table(name = "delivery_orders")
    public static class DeliveryOrder {
        @Id
        @GeneratedValue(strategy = GenerationType.IDENTITY)
        private Long id;
        private Long requestId;
        private String patientName;
        private String patientPhone;
        private String deliveryAddress;
        private String pharmacyName;
        private String itemsSummary;
        private Double totalAmount;
        private Integer etaMinutes;
        private String riderName;
        private String riderVehicleNo;
        private String status = "READY_FOR_PICKUP";

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public Long getRequestId() {
            return requestId;
        }

        public void setRequestId(Long requestId) {
            this.requestId = requestId;
        }

        public String getPatientName() {
            return patientName;
        }

        public void setPatientName(String patientName) {
            this.patientName = patientName;
        }

        public String getPatientPhone() {
            return patientPhone;
        }

        public void setPatientPhone(String patientPhone) {
            this.patientPhone = patientPhone;
        }

        public String getDeliveryAddress() {
            return deliveryAddress;
        }

        public void setDeliveryAddress(String deliveryAddress) {
            this.deliveryAddress = deliveryAddress;
        }

        public String getPharmacyName() {
            return pharmacyName;
        }

        public void setPharmacyName(String pharmacyName) {
            this.pharmacyName = pharmacyName;
        }

        public String getItemsSummary() {
            return itemsSummary;
        }

        public void setItemsSummary(String itemsSummary) {
            this.itemsSummary = itemsSummary;
        }

        public Double getTotalAmount() {
            return totalAmount;
        }

        public void setTotalAmount(Double totalAmount) {
            this.totalAmount = totalAmount;
        }

        public Integer getEtaMinutes() {
            return etaMinutes;
        }

        public void setEtaMinutes(Integer etaMinutes) {
            this.etaMinutes = etaMinutes;
        }

        public String getRiderName() {
            return riderName;
        }

        public void setRiderName(String riderName) {
            this.riderName = riderName;
        }

        public String getRiderVehicleNo() {
            return riderVehicleNo;
        }

        public void setRiderVehicleNo(String riderVehicleNo) {
            this.riderVehicleNo = riderVehicleNo;
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }
    }

    public interface UserRepository extends JpaRepository<AppUser, Long> {

        Optional<AppUser> findByPhoneAndRole(String phone, String role);

    }

    public interface MedicineRequestRepository extends JpaRepository<MedicineRequest, Long> {

        List<MedicineRequest> findAllByOrderByCreatedAtDesc();

    }

    public interface PharmacyOfferRepository extends JpaRepository<PharmacyOffer, Long> {

        List<PharmacyOffer> findByRequestId(Long requestId);

    }

    public interface DeliveryOrderRepository extends JpaRepository<DeliveryOrder, Long> {

        List<DeliveryOrder> findAllByOrderByIdDesc();

    }

    @RestController
    @RequestMapping("/api/v1")
    public static class PlatformController {
        private final UserRepository userRepo;
        private final MedicineRequestRepository requestRepo;
        private final PharmacyOfferRepository offerRepo;
        private final DeliveryOrderRepository orderRepo;

        public PlatformController(UserRepository u, MedicineRequestRepository r, PharmacyOfferRepository o,
                DeliveryOrderRepository d) {
            this.userRepo = u;
            this.requestRepo = r;
            this.offerRepo = o;
            this.orderRepo = d;
        }

        @PostMapping("/auth/login-or-register")
        public ResponseEntity<AppUser> authenticate(@RequestBody AppUser payload) {
            return userRepo.findByPhoneAndRole(payload.getPhone(), payload.getRole())
                    .map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.ok(userRepo.save(payload)));
        }

        @PostMapping("/customer/requests")
        public MedicineRequest createRequest(@RequestBody MedicineRequest req) {
            req.setStatus("PENDING_QUOTES");
            return requestRepo.save(req);
        }

        @GetMapping("/requests")
        public List<Map<String, Object>> getAllRequestsWithOffers() {
            List<Map<String, Object>> result = new ArrayList<>();
            for (MedicineRequest r : requestRepo.findAllByOrderByCreatedAtDesc()) {
                Map<String, Object> dto = new LinkedHashMap<>();
                dto.put("request", r);
                dto.put("offers", offerRepo.findByRequestId(r.getId()));
                result.add(dto);
            }
            return result;
        }

        @PostMapping("/pharmacist/requests/{requestId}/offers")
        public PharmacyOffer submitOffer(@PathVariable Long requestId, @RequestBody PharmacyOffer offer) {
            offer.setRequestId(requestId);
            PharmacyOffer saved = offerRepo.save(offer);
            requestRepo.findById(requestId).ifPresent(req -> {
                req.setStatus("OFFERS_RECEIVED");
                requestRepo.save(req);
            });
            return saved;
        }

        @PostMapping("/customer/offers/{offerId}/accept")
        public ResponseEntity<DeliveryOrder> acceptOffer(@PathVariable Long offerId) {
            PharmacyOffer offer = offerRepo.findById(offerId).orElseThrow();
            MedicineRequest req = requestRepo.findById(offer.getRequestId()).orElseThrow();
            req.setStatus("ORDERED");
            requestRepo.save(req);

            DeliveryOrder order = new DeliveryOrder();
            order.setRequestId(req.getId());
            order.setPatientName(req.getPatientName());
            order.setPatientPhone(req.getPatientPhone());
            order.setDeliveryAddress(req.getDeliveryAddress());
            order.setPharmacyName(offer.getPharmacyName());
            order.setItemsSummary(req.getItemsSummary());
            order.setTotalAmount(offer.getTotalPrice());
            order.setEtaMinutes(offer.getEtaMinutes());
            order.setStatus("READY_FOR_PICKUP");
            return ResponseEntity.ok(orderRepo.save(order));
        }

        @GetMapping("/orders")
        public List<DeliveryOrder> getAllOrders() {
            return orderRepo.findAllByOrderByIdDesc();
        }

        @PatchMapping("/rider/orders/{orderId}/status")
        public DeliveryOrder updateDeliveryStatus(@PathVariable Long orderId, @RequestBody Map<String, Object> body) {
            DeliveryOrder order = orderRepo.findById(orderId).orElseThrow();
            String nextStatus = String.valueOf(body.get("status"));
            order.setStatus(nextStatus);
            if (body.containsKey("riderName"))
                order.setRiderName(String.valueOf(body.get("riderName")));
            if (body.containsKey("riderVehicleNo"))
                order.setRiderVehicleNo(String.valueOf(body.get("riderVehicleNo")));
            order.setEtaMinutes("DELIVERED".equals(nextStatus) ? 0 : 8);
            return orderRepo.save(order);
        }
    }
}
