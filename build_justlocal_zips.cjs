const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('Building 4 separate JustLocal project folders & ZIP files...\n');

function writeFile(filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
}

// ============================================================================
// 1. JAVA SPRING BOOT + MYSQL BACKEND (Port 8080)
// ============================================================================
writeFile(
  'backend-spring-boot/pom.xml',
  `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.3.5</version>
        <relativePath/>
    </parent>
    <groupId>com.justlocal</groupId>
    <artifactId>justlocal-api</artifactId>
    <version>1.0.0</version>
    <properties>
        <java.version>17</java.version>
    </properties>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>com.mysql</groupId>
            <artifactId>mysql-connector-j</artifactId>
            <scope>runtime</scope>
        </dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
`
);

writeFile(
  'backend-spring-boot/src/main/resources/application.yml',
  `server:
  port: 8080
spring:
  datasource:
    url: \${SPRING_DATASOURCE_URL:jdbc:mysql://localhost:3306/justlocal_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata}
    username: \${SPRING_DATASOURCE_USERNAME:root}
    password: \${SPRING_DATASOURCE_PASSWORD:root}
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
`
);

writeFile(
  'backend-spring-boot/src/main/java/com/justlocal/api/JustLocalApplication.java',
  `package com.justlocal.api;

import jakarta.persistence.*;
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

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getFullName() { return fullName; }
        public void setFullName(String fullName) { this.fullName = fullName; }
        public String getPhone() { return phone; }
        public void setPhone(String phone) { this.phone = phone; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getPasswordHash() { return passwordHash; }
        public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }
        public String getRole() { return role; }
        public void setRole(String role) { this.role = role; }
        public String getAddress() { return address; }
        public void setAddress(String address) { this.address = address; }
        public String getPharmacyName() { return pharmacyName; }
        public void setPharmacyName(String pharmacyName) { this.pharmacyName = pharmacyName; }
        public String getLicenseId() { return licenseId; }
        public void setLicenseId(String licenseId) { this.licenseId = licenseId; }
        public String getVehicleNo() { return vehicleNo; }
        public void setVehicleNo(String vehicleNo) { this.vehicleNo = vehicleNo; }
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

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }
        public String getPatientPhone() { return patientPhone; }
        public void setPatientPhone(String patientPhone) { this.patientPhone = patientPhone; }
        public String getDeliveryAddress() { return deliveryAddress; }
        public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }
        public String getItemsSummary() { return itemsSummary; }
        public void setItemsSummary(String itemsSummary) { this.itemsSummary = itemsSummary; }
        public String getOcrSummary() { return ocrSummary; }
        public void setOcrSummary(String ocrSummary) { this.ocrSummary = ocrSummary; }
        public Boolean getPrescriptionConsent() { return prescriptionConsent; }
        public void setPrescriptionConsent(Boolean prescriptionConsent) { this.prescriptionConsent = prescriptionConsent; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
        public LocalDateTime getCreatedAt() { return createdAt; }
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

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getRequestId() { return requestId; }
        public void setRequestId(Long requestId) { this.requestId = requestId; }
        public String getPharmacyName() { return pharmacyName; }
        public void setPharmacyName(String pharmacyName) { this.pharmacyName = pharmacyName; }
        public String getLicenseId() { return licenseId; }
        public void setLicenseId(String licenseId) { this.licenseId = licenseId; }
        public Double getTotalPrice() { return totalPrice; }
        public void setTotalPrice(Double totalPrice) { this.totalPrice = totalPrice; }
        public Integer getEtaMinutes() { return etaMinutes; }
        public void setEtaMinutes(Integer etaMinutes) { this.etaMinutes = etaMinutes; }
        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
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

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getRequestId() { return requestId; }
        public void setRequestId(Long requestId) { this.requestId = requestId; }
        public String getPatientName() { return patientName; }
        public void setPatientName(String patientName) { this.patientName = patientName; }
        public String getPatientPhone() { return patientPhone; }
        public void setPatientPhone(String patientPhone) { this.patientPhone = patientPhone; }
        public String getDeliveryAddress() { return deliveryAddress; }
        public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }
        public String getPharmacyName() { return pharmacyName; }
        public void setPharmacyName(String pharmacyName) { this.pharmacyName = pharmacyName; }
        public String getItemsSummary() { return itemsSummary; }
        public void setItemsSummary(String itemsSummary) { this.itemsSummary = itemsSummary; }
        public Double getTotalAmount() { return totalAmount; }
        public void setTotalAmount(Double totalAmount) { this.totalAmount = totalAmount; }
        public Integer getEtaMinutes() { return etaMinutes; }
        public void setEtaMinutes(Integer etaMinutes) { this.etaMinutes = etaMinutes; }
        public String getRiderName() { return riderName; }
        public void setRiderName(String riderName) { this.riderName = riderName; }
        public String getRiderVehicleNo() { return riderVehicleNo; }
        public void setRiderVehicleNo(String riderVehicleNo) { this.riderVehicleNo = riderVehicleNo; }
        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }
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

        public PlatformController(UserRepository u, MedicineRequestRepository r, PharmacyOfferRepository o, DeliveryOrderRepository d) {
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
            if (body.containsKey("riderName")) order.setRiderName(String.valueOf(body.get("riderName")));
            if (body.containsKey("riderVehicleNo")) order.setRiderVehicleNo(String.valueOf(body.get("riderVehicleNo")));
            order.setEtaMinutes("DELIVERED".equals(nextStatus) ? 0 : 8);
            return orderRepo.save(order);
        }
    }
}
`
);

// ============================================================================
// HELPER TO GENERATE VITE + REACT + TAILWIND SCAFFOLD FOR EACH FRONTEND
// ============================================================================
function createFrontendScaffold(dirName, title, port, appCode) {
  writeFile(
    `${dirName}/package.json`,
    JSON.stringify(
      {
        name: dirName,
        private: true,
        version: '1.0.0',
        type: 'module',
        scripts: {
          dev: `vite --port ${port}`,
          build: 'vite build',
        },
        dependencies: {
          'lucide-react': '^0.460.0',
          react: '^18.3.1',
          'react-dom': '^18.3.1',
        },
        devDependencies: {
          '@vitejs/plugin-react': '^4.3.4',
          vite: '^6.0.0',
        },
      },
      null,
      2
    )
  );

  writeFile(
    `${dirName}/vite.config.js`,
    `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
});
`
  );

  writeFile(
    `${dirName}/index.html`,
    `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${title}</title>
    <script src="https://cdn.tailwindcss.com"></script>
  </head>
  <body class="bg-slate-100">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`
  );

  writeFile(
    `${dirName}/src/main.jsx`,
    `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`
  );

  writeFile(`${dirName}/src/App.jsx`, appCode);
}

// ============================================================================
// 2. CUSTOMER MOBILE APP (Port 3001)
// ============================================================================
const customerAppCode = `import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search, ShoppingBag, FileText, User, MapPin, Clock, CheckCircle2,
  AlertTriangle, Sparkles, Upload, LogOut, Truck, X, Info, HeartPulse, RefreshCw
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

const INITIAL_MEDICINES = [
  {
    id: 'MED-101', brandName: 'Augmentin 625 Duo Tablet',
    genericName: 'Amoxicillin (500mg) + Clavulanic Acid (125mg)',
    manufacturer: 'GlaxoSmithKline Pharmaceuticals', category: 'Antibiotic',
    brandPrice: 223.0, genericPrice: 89.0, packSize: '10 Tablets / Strip',
    requiresPrescription: true, allergenTag: 'Penicillin',
    indication: 'Treats bacterial infections of the respiratory tract, ear, sinus, skin, and urinary tract.',
    dosageGuidance: 'Usually taken twice daily with a meal to reduce stomach upset.',
    sideEffects: 'Mild nausea, diarrhea, or skin rash.'
  },
  {
    id: 'MED-102', brandName: 'Pan-D Capsule PR',
    genericName: 'Pantoprazole (40mg) + Domperidone (30mg)',
    manufacturer: 'Alkem Laboratories', category: 'Gastrointestinal',
    brandPrice: 199.0, genericPrice: 64.0, packSize: '15 Capsules / Strip',
    requiresPrescription: true, allergenTag: 'None',
    indication: 'Relieves acid reflux (GERD), heartburn, gastritis, and nausea.',
    dosageGuidance: 'Swallow whole 30–45 minutes before breakfast on an empty stomach.',
    sideEffects: 'Dry mouth, mild headache, or dizziness.'
  },
  {
    id: 'MED-103', brandName: 'Dolo 650 Tablet',
    genericName: 'Paracetamol (650mg)',
    manufacturer: 'Micro Labs Ltd', category: 'Analgesic & Antipyretic',
    brandPrice: 33.5, genericPrice: 14.0, packSize: '15 Tablets / Strip',
    requiresPrescription: false, allergenTag: 'None',
    indication: 'Reduces fever and relieves mild-to-moderate pain.',
    dosageGuidance: 'Maintain at least 4–6 hours between doses.',
    sideEffects: 'Generally well tolerated when taken within recommended limits.'
  },
  {
    id: 'MED-104', brandName: 'Telma 40 Tablet',
    genericName: 'Telmisartan (40mg)',
    manufacturer: 'Glenmark Pharmaceuticals', category: 'Cardiovascular / Antihypertensive',
    brandPrice: 245.0, genericPrice: 72.0, packSize: '15 Tablets / Strip',
    requiresPrescription: true, allergenTag: 'None',
    indication: 'Controls high blood pressure (hypertension).',
    dosageGuidance: 'Take once daily at the same time each day.',
    sideEffects: 'Dizziness when standing up quickly, mild back pain.'
  }
];

const getInitials = (fullName) => {
  if (!fullName || !fullName.trim()) return 'U';
  const parts = fullName.trim().split(/\\s+/);
  return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function App() {
  const [toast, setToast] = useState(null);
  const notify = (title, message, type = 'success') => {
    setToast({ title, message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const [custUser, setCustUser] = useState(null);
  const [custAuthMode, setCustAuthMode] = useState('LOGIN');
  const [custLoginForm, setCustLoginForm] = useState({
    name: '', phone: '', password: '', address: 'Flat 304, Neelkanth Heights, Sector 12, Kalamboli, Panvel'
  });
  const [custTab, setCustTab] = useState('DISCOVER');
  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedMedicineModal, setSelectedMedicineModal] = useState(null);
  const [cart, setCart] = useState([]);
  const [familyProfiles] = useState([
    { id: 'SELF', label: 'Self (Primary)', allergy: 'None' },
    { id: 'DAD', label: 'Father (62 yrs)', allergy: 'Penicillin' },
  ]);
  const [selectedProfileId, setSelectedProfileId] = useState('SELF');
  const fileInputRef = useRef(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [rxConsent, setRxConsent] = useState(false);
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrExtractedItems, setOcrExtractedItems] = useState([]);
  const [ocrDoctorNote, setOcrDoctorNote] = useState('');
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);

  const syncFromBackend = async () => {
    try {
      const [reqRes, ordRes] = await Promise.all([
        fetch(\`\${API_BASE_URL}/requests\`),
        fetch(\`\${API_BASE_URL}/orders\`),
      ]);
      if (reqRes.ok) {
        const rawReqs = await reqRes.json();
        setRequests(rawReqs.map(({ request, offers }) => ({
          id: \`REQ-\${request.id}\`, backendId: request.id, patientName: request.patientName,
          patientPhone: request.patientPhone, createdAt: 'Live',
          items: [{ name: request.itemsSummary, qty: 1 }], status: request.status,
          offers: (offers || []).map((o) => ({
            id: o.id, pharmacyName: o.pharmacyName, licenseId: o.licenseId || 'MH-MZ2-419820',
            distance: '0.6 km', totalPrice: o.totalPrice, etaMinutes: o.etaMinutes
          }))
        })));
      }
      if (ordRes.ok) {
        const rawOrds = await ordRes.json();
        setOrders(rawOrds.map((o) => ({
          id: \`ORD-\${o.id}\`, backendId: o.id, patientName: o.patientName,
          deliveryAddress: o.deliveryAddress, pharmacyName: o.pharmacyName,
          items: [o.itemsSummary], totalAmount: o.totalAmount, status: o.status,
          etaMinutes: o.etaMinutes ?? 15, riderName: o.riderName, riderVehicleNo: o.riderVehicleNo
        })));
      }
    } catch {}
  };

  useEffect(() => {
    if (!custUser) return;
    syncFromBackend();
    const timer = setInterval(syncFromBackend, 3000);
    return () => clearInterval(timer);
  }, [custUser]);

  const filteredMedicines = useMemo(() => {
    return INITIAL_MEDICINES.filter((m) => {
      const matchesCat = selectedCategory === 'ALL' || m.category === selectedCategory;
      const q = appliedSearch.trim().toLowerCase();
      if (!q) return matchesCat;
      return matchesCat && (m.brandName.toLowerCase().includes(q) || m.genericName.toLowerCase().includes(q));
    });
  }, [appliedSearch, selectedCategory]);

  const handleCustomerAuth = async (e) => {
    e.preventDefault();
    if (!custLoginForm.phone.trim()) return;
    const resolvedName = custLoginForm.name.trim() || \`User (\${custLoginForm.phone.slice(-4)})\`;
    const payload = {
      fullName: resolvedName, phone: custLoginForm.phone.trim(),
      passwordHash: custLoginForm.password, role: 'CUSTOMER',
      address: custLoginForm.address.trim() || 'Kalamboli, Panvel'
    };
    try {
      const res = await fetch(\`\${API_BASE_URL}/auth/login-or-register\`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      });
      if (res.ok) {
        const saved = await res.json();
        setCustUser({ name: saved.fullName, phone: saved.phone, address: saved.address || payload.address });
        notify('Welcome to JustLocal', \`Signed in as \${saved.fullName}\`);
        return;
      }
    } catch {}
    setCustUser({ name: resolvedName, phone: payload.phone, address: payload.address });
    notify('Welcome to JustLocal', \`Signed in as \${resolvedName}\`);
  };

  const postRequestToSpringBoot = async (itemsSummary, ocrSummary, consentFlag) => {
    const body = {
      patientName: custUser.name, patientPhone: custUser.phone, deliveryAddress: custUser.address,
      itemsSummary, ocrSummary, prescriptionConsent: consentFlag
    };
    try {
      const res = await fetch(\`\${API_BASE_URL}/customer/requests\`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
      if (res.ok) {
        const saved = await res.json();
        await syncFromBackend();
        return \`REQ-\${saved.id}\`;
      }
    } catch {}
    return 'REQ-LOCAL';
  };

  const handleDirectOrderMedicine = async (med, preferGeneric = true) => {
    const activeProfile = familyProfiles.find((p) => p.id === selectedProfileId);
    if (activeProfile && activeProfile.allergy !== 'None' && med.allergenTag === activeProfile.allergy) {
      notify('Allergy Alert', \`\${activeProfile.label} has a recorded \${activeProfile.allergy} allergy.\`, 'error');
      return;
    }
    const itemName = preferGeneric ? \`\${med.genericName} (Generic for \${med.brandName}) (x1)\` : \`\${med.brandName} (x1)\`;
    const reqId = await postRequestToSpringBoot(itemName, 'Direct medicine order', true);
    setCustTab('ORDERS');
    notify(\`Request \${reqId} Sent\`, 'Sent to 5 nearby verified pharmacies.');
  };

  const handleAcceptOffer = async (req, offer) => {
    try {
      const res = await fetch(\`\${API_BASE_URL}/customer/offers/\${offer.id}/accept\`, { method: 'POST' });
      if (res.ok) {
        const savedOrder = await res.json();
        await syncFromBackend();
        notify(\`Order ORD-\${savedOrder.id} Confirmed\`, \`\${offer.pharmacyName} is packing your medicines.\`);
      }
    } catch {}
  };

  const handleRunOcrExtraction = (fileName = 'Prescription_Scan.jpg') => {
    setUploadedFileName(fileName);
    setOcrScanning(true);
    setTimeout(() => {
      setOcrScanning(false);
      setOcrDoctorNote('Dr. Sneha Patil (Reg: MMC-2019/04812) • Verified Rx');
      setOcrExtractedItems([
        { id: 'OCR-1', name: 'Amoxicillin (500mg) + Clavulanic Acid (125mg) [Generic for Augmentin 625]', qty: 1, unitPrice: 89.0, mrp: 223.0 },
        { id: 'OCR-2', name: 'Pantoprazole (40mg) + Domperidone (30mg) [Generic for Pan-D]', qty: 1, unitPrice: 64.0, mrp: 199.0 }
      ]);
      notify('Prescription Extracted', '2 medicines identified.');
    }, 800);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-teal-50/40 text-slate-900 font-sans flex items-center justify-center py-6 px-3">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-start gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 mt-0.5" />
          <div className="flex-1 text-xs">
            <p className="font-bold text-sm">{toast.title}</p>
            <p className="text-slate-300 mt-0.5">{toast.message}</p>
          </div>
          <button onClick={() => setToast(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="w-full max-w-[430px] bg-white rounded-[2.5rem] shadow-2xl border-[8px] border-slate-900 overflow-hidden flex flex-col min-h-[760px] max-h-[840px]">
        <div className="bg-slate-900 text-white px-6 py-2 flex items-center justify-between text-[11px] font-semibold">
          <span>9:41 AM</span>
          <div className="w-20 h-4 bg-black rounded-full" />
          <span>5G • 100%</span>
        </div>

        {!custUser ? (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-center">
            <div className="text-center mb-6">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-teal-600 text-white flex items-center justify-center shadow-lg mb-3">
                <HeartPulse className="w-8 h-8" />
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900">Just<span className="text-teal-600">Local</span></h1>
            </div>
            <div className="grid grid-cols-2 bg-slate-100 p-1 rounded-xl mb-5">
              <button type="button" onClick={() => setCustAuthMode('LOGIN')} className={\`py-2 text-xs font-bold rounded-lg \${custAuthMode === 'LOGIN' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'}\`}>Login</button>
              <button type="button" onClick={() => setCustAuthMode('REGISTER')} className={\`py-2 text-xs font-bold rounded-lg \${custAuthMode === 'REGISTER' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'}\`}>New Registration</button>
            </div>
            <form onSubmit={handleCustomerAuth} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name {custAuthMode === 'REGISTER' ? '*' : '(Optional for Login)'}</label>
                <input type="text" required={custAuthMode === 'REGISTER'} placeholder="Enter your full name" value={custLoginForm.name} onChange={(e) => setCustLoginForm({ ...custLoginForm, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Mobile Number *</label>
                <input type="tel" required placeholder="+91 98XXX XXXXX" value={custLoginForm.phone} onChange={(e) => setCustLoginForm({ ...custLoginForm, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password *</label>
                <input type="password" required placeholder="Enter your password" value={custLoginForm.password} onChange={(e) => setCustLoginForm({ ...custLoginForm, password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              </div>
              <button type="submit" className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm shadow-md">
                {custAuthMode === 'LOGIN' ? 'Sign In to App' : 'Create Account'}
              </button>
            </form>
          </div>
        ) : (
          <>
            <div className="px-4 py-3 bg-gradient-to-r from-teal-700 to-emerald-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-white/20 border border-white/40 flex items-center justify-center font-extrabold text-sm">{getInitials(custUser.name)}</div>
                <div className="min-w-0">
                  <p className="text-xs font-bold truncate">{custUser.name}</p>
                  <p className="text-[10px] text-teal-100 truncate">{custUser.phone} • Kalamboli, Panvel</p>
                </div>
              </div>
              <button onClick={() => setCustUser(null)} className="p-2 rounded-xl bg-white/10"><LogOut className="w-4 h-4" /></button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
              {custTab === 'DISCOVER' && (
                <>
                  <form onSubmit={(e) => { e.preventDefault(); setAppliedSearch(searchInput); }} className="space-y-2">
                    <div className="flex items-center gap-2">
                      <input type="text" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search medicine or salt (e.g. Pan-D, Dolo)..." className="flex-1 px-3 py-2.5 rounded-xl bg-white border border-slate-300 text-xs" />
                      <button type="submit" className="px-4 py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold">Search</button>
                    </div>
                    <div className="flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-slate-200">
                      <span className="text-[11px] font-semibold text-slate-600">Ordering For:</span>
                      <select value={selectedProfileId} onChange={(e) => setSelectedProfileId(e.target.value)} className="text-xs font-bold text-teal-700 bg-teal-50 px-2 py-1 rounded-lg">
                        {familyProfiles.map((p) => (<option key={p.id} value={p.id}>{p.label}</option>))}
                      </select>
                    </div>
                  </form>

                  <div className="space-y-3">
                    {filteredMedicines.map((med) => (
                      <div key={med.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2.5">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="text-sm font-extrabold text-slate-900">{med.brandName}</h3>
                            <p className="text-[11px] font-semibold text-teal-700">{med.genericName}</p>
                            <p className="text-[10px] font-bold text-emerald-700 flex items-center gap-1 mt-1"><Clock className="w-3 h-3" /> Fast Local Delivery in 15–25 mins</p>
                          </div>
                          <button onClick={() => setSelectedMedicineModal(med)} className="p-1.5 rounded-lg bg-slate-100"><Info className="w-4 h-4" /></button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-2 rounded-xl bg-slate-50 border border-slate-200">
                            <p className="text-[10px] text-slate-500">Branded MRP</p>
                            <p className="text-sm font-bold line-through">₹{med.brandPrice.toFixed(2)}</p>
                          </div>
                          <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200">
                            <p className="text-[10px] font-bold text-emerald-800">Generic Eq.</p>
                            <p className="text-sm font-extrabold text-emerald-900">₹{med.genericPrice.toFixed(2)}</p>
                            <button onClick={() => handleDirectOrderMedicine(med, true)} className="mt-1.5 w-full py-1 rounded-lg bg-teal-600 text-white text-[10px] font-bold">Order Now</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}

              {custTab === 'UPLOAD_RX' && (
                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                    <h2 className="text-sm font-extrabold">Upload Prescription (OCR)</h2>
                    <input ref={fileInputRef} type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => e.target.files?.[0] && handleRunOcrExtraction(e.target.files[0].name)} />
                    <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-teal-300 bg-teal-50/40 rounded-2xl p-5 text-center cursor-pointer">
                      <Upload className="w-7 h-7 text-teal-600 mx-auto mb-2" />
                      <p className="text-xs font-bold">{uploadedFileName || 'Tap to upload Prescription'}</p>
                    </div>
                    <button type="button" onClick={() => handleRunOcrExtraction('Sample_Rx.jpg')} className="w-full py-2 rounded-xl bg-slate-100 text-xs font-bold">Scan Sample Prescription with OCR</button>
                    <label className="flex items-start gap-2 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px]">
                      <input type="checkbox" checked={rxConsent} onChange={(e) => setRxConsent(e.target.checked)} className="mt-0.5" />
                      <span>I consent to share this prescription with up to 5 nearby verified pharmacies.</span>
                    </label>
                  </div>
                  {ocrScanning && <p className="text-center text-xs font-bold">Scanning Prescription...</p>}
                  {!ocrScanning && ocrExtractedItems.length > 0 && (
                    <div className="bg-white p-4 rounded-2xl border border-emerald-200 space-y-3">
                      <p className="text-xs font-extrabold text-emerald-800">{ocrDoctorNote}</p>
                      {ocrExtractedItems.map((it) => (<p key={it.id} className="text-xs font-bold">• {it.name}</p>))}
                      <button onClick={async () => {
                        if (!rxConsent) return notify('Consent Required', 'Please check consent box.', 'error');
                        const summary = ocrExtractedItems.map((i) => i.name).join(', ');
                        await postRequestToSpringBoot(summary, ocrDoctorNote, true);
                        setCustTab('ORDERS');
                      }} className="w-full py-2.5 rounded-xl bg-teal-600 text-white text-xs font-bold">Send Prescription Request</button>
                    </div>
                  )}
                </div>
              )}

              {custTab === 'ORDERS' && (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div key={ord.id} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-2.5">
                      <div className="flex justify-between">
                        <span className="text-xs font-extrabold">{ord.id} • {ord.pharmacyName}</span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">{ord.status}</span>
                      </div>
                      <div className="p-3 rounded-xl bg-teal-600 text-white flex justify-between items-center">
                        <div>
                          <p className="text-[10px] uppercase">Estimated Arrival</p>
                          <p className="text-lg font-extrabold">{ord.etaMinutes} mins</p>
                        </div>
                        <Truck className="w-6 h-6" />
                      </div>
                      <p className="text-xs text-slate-600">{ord.items.join(', ')}</p>
                      <p className="text-xs font-extrabold">Payable (COD): ₹{Number(ord.totalAmount || 0).toFixed(2)}</p>
                    </div>
                  ))}

                  {requests.map((req) => (
                    <div key={req.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 space-y-2">
                      <p className="text-xs font-extrabold">{req.id}</p>
                      <p className="text-[11px] text-slate-600">{req.items.map((i) => i.name).join(', ')}</p>
                      {req.offers.length === 0 ? (
                        <p className="text-[11px] font-bold text-teal-700">Sent to 5 Verified Pharmacies • Reviewing...</p>
                      ) : (
                        req.offers.map((offer) => (
                          <div key={offer.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                            <div className="flex justify-between text-xs font-extrabold">
                              <span>{offer.pharmacyName}</span>
                              <span>₹{Number(offer.totalPrice).toFixed(2)} ({offer.etaMinutes} mins)</span>
                            </div>
                            {req.status !== 'ORDERED' && (
                              <button onClick={() => handleAcceptOffer(req, offer)} className="w-full py-1.5 rounded-lg bg-teal-600 text-white text-[11px] font-bold">Accept Quote &amp; Order</button>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  ))}
                </div>
              )}

              {custTab === 'PROFILE' && (
                <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-teal-600 text-white font-extrabold text-xl flex items-center justify-center mx-auto">{getInitials(custUser.name)}</div>
                  <h2 className="text-base font-extrabold">{custUser.name}</h2>
                  <p className="text-xs text-slate-600">{custUser.phone}</p>
                  <button onClick={() => setCustUser(null)} className="w-full py-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold">Logout</button>
                </div>
              )}
            </div>

            <div className="bg-white border-t border-slate-200 px-2 py-2 grid grid-cols-4 gap-1">
              {[
                { id: 'DISCOVER', label: 'Search', icon: Search },
                { id: 'UPLOAD_RX', label: 'Upload Rx', icon: Upload },
                { id: 'ORDERS', label: 'Orders', icon: ShoppingBag },
                { id: 'PROFILE', label: 'Profile', icon: User }
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button key={item.id} onClick={() => setCustTab(item.id)} className={\`flex flex-col items-center py-1.5 rounded-xl text-[10px] font-bold \${custTab === item.id ? 'text-teal-700 bg-teal-50' : 'text-slate-500'}\`}>
                    <Icon className="w-4 h-4 mb-0.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
`;

createFrontendScaffold('customer-mobile-app', 'JustLocal — Customer App', 3001, customerAppCode);

// ============================================================================
// 3. PHARMACIST WEB PORTAL (Port 3002)
// ============================================================================
const pharmacistAppCode = `import React, { useState, useEffect } from 'react';
import { Store, ClipboardList, Package, Truck, LogOut, ShieldCheck, CheckCircle2, HeartPulse, X } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

const INITIAL_INVENTORY = [
  { id: 'INV-01', name: 'Augmentin 625 Duo Tablet', generic: 'Amoxicillin 500mg + Clavulanic Acid 125mg', batch: 'AUG-26B', expiry: '11/2027', genericPrice: 89.0, stockCount: 42, inStock: true },
  { id: 'INV-02', name: 'Pan-D Capsule PR', generic: 'Pantoprazole 40mg + Domperidone 30mg', batch: 'PND-88A', expiry: '08/2027', genericPrice: 64.0, stockCount: 65, inStock: true },
  { id: 'INV-03', name: 'Dolo 650 Tablet', generic: 'Paracetamol 650mg', batch: 'DLO-419', expiry: '03/2028', genericPrice: 14.0, stockCount: 120, inStock: true }
];

const getInitials = (fullName) => {
  if (!fullName || !fullName.trim()) return 'PH';
  const parts = fullName.trim().split(/\\s+/);
  return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function App() {
  const [toast, setToast] = useState(null);
  const notify = (title, message) => { setToast({ title, message }); setTimeout(() => setToast(null), 4000); };

  const [pharmUser, setPharmUser] = useState(null);
  const [pharmLoginForm, setPharmLoginForm] = useState({ pharmacyName: '', pharmacistName: '', licenseId: '', email: '', password: '' });
  const [pharmTab, setPharmTab] = useState('REQUESTS');
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [quoteDrafts, setQuoteDrafts] = useState({});

  const syncFromBackend = async () => {
    try {
      const [reqRes, ordRes] = await Promise.all([fetch(\`\${API_BASE_URL}/requests\`), fetch(\`\${API_BASE_URL}/orders\`)]);
      if (reqRes.ok) {
        const rawReqs = await reqRes.json();
        setRequests(rawReqs.map(({ request, offers }) => ({
          id: \`REQ-\${request.id}\`, backendId: request.id, patientName: request.patientName,
          patientPhone: request.patientPhone, ocrSummary: request.ocrSummary || 'Direct medicine request',
          items: [{ name: request.itemsSummary, qty: 1 }], status: request.status, offers: offers || []
        })));
      }
      if (ordRes.ok) {
        const rawOrds = await ordRes.json();
        setOrders(rawOrds.map((o) => ({
          id: \`ORD-\${o.id}\`, patientName: o.patientName, patientPhone: o.patientPhone,
          deliveryAddress: o.deliveryAddress, items: [o.itemsSummary], totalAmount: o.totalAmount, status: o.status
        })));
      }
    } catch {}
  };

  useEffect(() => {
    if (!pharmUser) return;
    syncFromBackend();
    const interval = setInterval(syncFromBackend, 3000);
    return () => clearInterval(interval);
  }, [pharmUser]);

  const handlePharmacistLogin = (e) => {
    e.preventDefault();
    setPharmUser({
      pharmacyName: pharmLoginForm.pharmacyName.trim() || 'Sanjeevani Chemist & Druggist',
      pharmacistName: pharmLoginForm.pharmacistName.trim() || 'Dr. Rajesh Deshmukh',
      licenseId: pharmLoginForm.licenseId.trim().toUpperCase() || 'MH-MZ2-419820',
      email: pharmLoginForm.email.trim()
    });
  };

  const handleSendPharmacyQuote = async (req) => {
    const draft = quoteDrafts[req.id] || {};
    const price = parseFloat(draft.price);
    const eta = parseInt(draft.eta, 10) || 20;
    if (!price || price <= 0) return;
    try {
      const res = await fetch(\`\${API_BASE_URL}/pharmacist/requests/\${req.backendId}/offers\`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pharmacyName: pharmUser.pharmacyName, licenseId: pharmUser.licenseId, totalPrice: price, etaMinutes: eta })
      });
      if (res.ok) {
        await syncFromBackend();
        notify('Quote Sent', \`Offer of ₹\${price.toFixed(2)} sent to \${req.patientName}.\`);
      }
    } catch {}
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex flex-col">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <div className="text-xs"><p className="font-bold">{toast.title}</p><p className="text-slate-300">{toast.message}</p></div>
          <button onClick={() => setToast(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center"><HeartPulse className="w-5 h-5" /></div>
        <span className="text-lg font-extrabold">Just<span className="text-indigo-600">Local</span> Pharmacist Web Portal</span>
      </header>

      {!pharmUser ? (
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 p-8 space-y-5">
            <h1 className="text-xl font-extrabold">Partner Pharmacy Sign In</h1>
            <form onSubmit={handlePharmacistLogin} className="space-y-3.5">
              <input type="text" required placeholder="Pharmacy Store Name" value={pharmLoginForm.pharmacyName} onChange={(e) => setPharmLoginForm({ ...pharmLoginForm, pharmacyName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="text" required placeholder="State Drug License ID (MH-MZ2-XXXXXX)" value={pharmLoginForm.licenseId} onChange={(e) => setPharmLoginForm({ ...pharmLoginForm, licenseId: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="text" required placeholder="Registered Pharmacist Full Name" value={pharmLoginForm.pharmacistName} onChange={(e) => setPharmLoginForm({ ...pharmLoginForm, pharmacistName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="email" required placeholder="Partner Email" value={pharmLoginForm.email} onChange={(e) => setPharmLoginForm({ ...pharmLoginForm, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="password" required placeholder="Password" value={pharmLoginForm.password} onChange={(e) => setPharmLoginForm({ ...pharmLoginForm, password: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-3 rounded-xl bg-indigo-600 text-white font-bold text-sm">Sign In to Pharmacy Dashboard</button>
            </form>
          </div>
        </div>
      ) : (
        <div className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <aside className="lg:col-span-3 space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-2">
              <div className="w-11 h-11 rounded-xl bg-indigo-600 text-white font-extrabold flex items-center justify-center">{getInitials(pharmUser.pharmacyName)}</div>
              <p className="text-sm font-extrabold">{pharmUser.pharmacyName}</p>
              <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1"><ShieldCheck className="w-3.5 h-3.5" /> {pharmUser.licenseId}</p>
            </div>
            <div className="bg-white p-2 rounded-2xl border border-slate-200 space-y-1">
              <button onClick={() => setPharmTab('REQUESTS')} className={\`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold \${pharmTab === 'REQUESTS' ? 'bg-indigo-600 text-white' : 'text-slate-700'}\`}><span className="flex items-center gap-2"><ClipboardList className="w-4 h-4" /> Patient Requests ({requests.length})</span></button>
              <button onClick={() => setPharmTab('INVENTORY')} className={\`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold \${pharmTab === 'INVENTORY' ? 'bg-indigo-600 text-white' : 'text-slate-700'}\`}><span className="flex items-center gap-2"><Package className="w-4 h-4" /> Carry List ({inventory.length})</span></button>
              <button onClick={() => setPharmTab('ORDERS')} className={\`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold \${pharmTab === 'ORDERS' ? 'bg-indigo-600 text-white' : 'text-slate-700'}\`}><span className="flex items-center gap-2"><Truck className="w-4 h-4" /> Active Orders ({orders.length})</span></button>
              <button onClick={() => setPharmUser(null)} className="w-full flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600"><LogOut className="w-4 h-4" /> Sign Out</button>
            </div>
          </aside>

          <section className="lg:col-span-9 space-y-4">
            {pharmTab === 'REQUESTS' && requests.map((req) => {
              const draft = quoteDrafts[req.id] || { price: '', eta: '20' };
              return (
                <div key={req.id} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm font-extrabold">{req.patientName} ({req.patientPhone}) • {req.id}</span>
                    <span className="text-xs font-bold text-indigo-700">{req.status}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700">{req.items.map((i) => i.name).join(', ')}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input type="number" placeholder="Total Quote Price (₹)" value={draft.price} onChange={(e) => setQuoteDrafts({ ...quoteDrafts, [req.id]: { ...draft, price: e.target.value } })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold" />
                    <input type="number" placeholder="ETA (Mins)" value={draft.eta} onChange={(e) => setQuoteDrafts({ ...quoteDrafts, [req.id]: { ...draft, eta: e.target.value } })} className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold" />
                    <button onClick={() => handleSendPharmacyQuote(req)} className="py-2 px-4 rounded-xl bg-indigo-600 text-white text-xs font-bold">Send Confirmed Quote</button>
                  </div>
                </div>
              );
            })}

            {pharmTab === 'INVENTORY' && (
              <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b"><tr><th className="p-3">Medicine</th><th className="p-3">Batch</th><th className="p-3">Generic Price</th><th className="p-3">Stock</th></tr></thead>
                  <tbody className="divide-y">
                    {inventory.map((it) => (
                      <tr key={it.id}><td className="p-3 font-bold">{it.name}</td><td className="p-3">{it.batch}</td><td className="p-3 font-bold text-emerald-700">₹{it.genericPrice}</td><td className="p-3">{it.stockCount} strips</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {pharmTab === 'ORDERS' && orders.map((ord) => (
              <div key={ord.id} className="bg-white p-5 rounded-2xl border border-slate-200 flex justify-between items-center">
                <div>
                  <p className="text-sm font-extrabold">{ord.id} • {ord.patientName}</p>
                  <p className="text-xs text-slate-600">{ord.items.join(', ')}</p>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800">{ord.status}</span>
              </div>
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
`;

createFrontendScaffold('pharmacist-web-portal', 'JustLocal — Pharmacist Web Portal', 3002, pharmacistAppCode);

// ============================================================================
// 4. DELIVERY PARTNER MOBILE APP (Port 3003)
// ============================================================================
const deliveryAppCode = `import React, { useState, useEffect } from 'react';
import { Truck, LogOut, CheckCircle2, X } from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

const getInitials = (fullName) => {
  if (!fullName || !fullName.trim()) return 'RD';
  const parts = fullName.trim().split(/\\s+/);
  return parts.length === 1 ? parts[0].slice(0, 2).toUpperCase() : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export default function App() {
  const [toast, setToast] = useState(null);
  const notify = (title, message) => { setToast({ title, message }); setTimeout(() => setToast(null), 4000); };

  const [riderUser, setRiderUser] = useState(null);
  const [riderLoginForm, setRiderLoginForm] = useState({ name: '', phone: '', vehicleNo: '' });
  const [riderOnline, setRiderOnline] = useState(true);
  const [riderTab, setRiderTab] = useState('ACTIVE');
  const [orders, setOrders] = useState([]);

  const syncOrders = async () => {
    try {
      const res = await fetch(\`\${API_BASE_URL}/orders\`);
      if (res.ok) {
        const rawOrds = await res.json();
        setOrders(rawOrds.map((o) => ({
          id: \`ORD-\${o.id}\`, backendId: o.id, patientName: o.patientName, patientPhone: o.patientPhone,
          deliveryAddress: o.deliveryAddress, pharmacyName: o.pharmacyName,
          items: [o.itemsSummary], totalAmount: o.totalAmount || 0, payout: 40.0, status: o.status
        })));
      }
    } catch {}
  };

  useEffect(() => {
    if (!riderUser) return;
    syncOrders();
    const interval = setInterval(syncOrders, 3000);
    return () => clearInterval(interval);
  }, [riderUser]);

  const handleRiderLogin = (e) => {
    e.preventDefault();
    setRiderUser({
      name: riderLoginForm.name.trim() || 'Vikram Mane',
      phone: riderLoginForm.phone.trim(),
      vehicleNo: riderLoginForm.vehicleNo.trim() || 'MH-46-BK-4821'
    });
  };

  const handleAdvanceDelivery = async (ord, nextStatus) => {
    try {
      const res = await fetch(\`\${API_BASE_URL}/rider/orders/\${ord.backendId}/status\`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, riderName: riderUser.name, riderVehicleNo: riderUser.vehicleNo })
      });
      if (res.ok) {
        await syncOrders();
        notify('Status Updated', \`Order \${ord.id} marked as \${nextStatus}.\`);
      }
    } catch {}
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-amber-50/40 text-slate-900 font-sans flex items-center justify-center py-6 px-3">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <div className="text-xs"><p className="font-bold">{toast.title}</p><p className="text-slate-300">{toast.message}</p></div>
          <button onClick={() => setToast(null)}><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="w-full max-w-[430px] bg-white rounded-[2.5rem] shadow-2xl border-[8px] border-slate-900 overflow-hidden flex flex-col min-h-[760px] max-h-[840px]">
        <div className="bg-slate-900 text-white px-6 py-2 flex items-center justify-between text-[11px] font-semibold">
          <span>9:41 AM</span>
          <div className="w-20 h-4 bg-black rounded-full" />
          <span>5G • 94%</span>
        </div>

        {!riderUser ? (
          <div className="flex-1 p-6 flex flex-col justify-center">
            <div className="text-center mb-6">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-600 text-white flex items-center justify-center shadow-lg mb-3"><Truck className="w-8 h-8" /></div>
              <h1 className="text-2xl font-extrabold">Just<span className="text-amber-600">Local</span> Rider App</h1>
            </div>
            <form onSubmit={handleRiderLogin} className="space-y-3.5">
              <input type="text" required placeholder="Rider Full Name" value={riderLoginForm.name} onChange={(e) => setRiderLoginForm({ ...riderLoginForm, name: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="tel" required placeholder="Mobile Number" value={riderLoginForm.phone} onChange={(e) => setRiderLoginForm({ ...riderLoginForm, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <input type="text" required placeholder="Vehicle Registration No. (MH-46-BK-4821)" value={riderLoginForm.vehicleNo} onChange={(e) => setRiderLoginForm({ ...riderLoginForm, vehicleNo: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="w-full py-3 rounded-xl bg-amber-600 text-white font-bold text-sm">Go Online &amp; Start Shifts</button>
            </form>
          </div>
        ) : (
          <>
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-amber-500 text-slate-950 font-extrabold text-sm flex items-center justify-center">{getInitials(riderUser.name)}</div>
                <div><p className="text-xs font-bold">{riderUser.name}</p><p className="text-[10px] text-slate-300">{riderUser.vehicleNo}</p></div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setRiderOnline(!riderOnline)} className={\`px-2.5 py-1 rounded-full text-[10px] font-extrabold \${riderOnline ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-slate-300'}\`}>{riderOnline ? '● ON DUTY' : '○ OFFLINE'}</button>
                <button onClick={() => setRiderUser(null)} className="p-1.5 rounded-lg bg-slate-800"><LogOut className="w-4 h-4" /></button>
              </div>
            </div>

            <div className="grid grid-cols-2 bg-white border-b">
              <button onClick={() => setRiderTab('ACTIVE')} className={\`py-2.5 text-xs font-extrabold border-b-2 \${riderTab === 'ACTIVE' ? 'border-amber-600 text-amber-700' : 'border-transparent text-slate-500'}\`}>Active Tasks ({orders.filter((o) => o.status !== 'DELIVERED').length})</button>
              <button onClick={() => setRiderTab('HISTORY')} className={\`py-2.5 text-xs font-extrabold border-b-2 \${riderTab === 'HISTORY' ? 'border-amber-600 text-amber-700' : 'border-transparent text-slate-500'}\`}>Completed ({orders.filter((o) => o.status === 'DELIVERED').length})</button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
              {orders.filter((o) => (riderTab === 'ACTIVE' ? o.status !== 'DELIVERED' : o.status === 'DELIVERED')).map((ord) => (
                <div key={ord.id} className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex justify-between text-xs font-extrabold"><span>{ord.id}</span><span className="text-amber-700">Earn ₹{ord.payout}</span></div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border text-xs"><p className="font-bold">Pickup: {ord.pharmacyName}</p></div>
                  <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs"><p className="font-bold">Drop: {ord.patientName} ({ord.patientPhone})</p><p className="text-[11px]">{ord.deliveryAddress}</p></div>
                  {ord.status === 'READY_FOR_PICKUP' && (
                    <button onClick={() => handleAdvanceDelivery(ord, 'OUT_FOR_DELIVERY')} className="w-full py-2.5 rounded-xl bg-amber-600 text-white font-bold text-xs">Confirm Pickup from Pharmacy</button>
                  )}
                  {ord.status === 'OUT_FOR_DELIVERY' && (
                    <button onClick={() => handleAdvanceDelivery(ord, 'DELIVERED')} className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs">Mark Medicine Delivered</button>
                  )}
                  {ord.status === 'DELIVERED' && <div className="text-center text-xs font-extrabold text-emerald-700">✓ Delivered</div>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
`;

createFrontendScaffold('delivery-partner-app', 'JustLocal — Delivery Partner App', 3003, deliveryAppCode);

// ============================================================================
// 5. ZIP ALL 4 FOLDERS AUTOMATICALLY (Cross-Platform: Windows / Mac / Linux)
// ============================================================================
const folders = [
  'backend-spring-boot',
  'customer-mobile-app',
  'pharmacist-web-portal',
  'delivery-partner-app',
];

for (const folder of folders) {
  const zipFile = `${folder}.zip`;
  if (fs.existsSync(zipFile)) fs.unlinkSync(zipFile);

  try {
    if (process.platform === 'win32') {
      execSync(
        `powershell -NoProfile -Command "Compress-Archive -Path '${folder}' -DestinationPath '${zipFile}' -Force"`,
        { stdio: 'ignore' }
      );
    } else {
      execSync(`zip -rq "${zipFile}" "${folder}"`, { stdio: 'ignore' });
    }
    console.log(`✅ Created ${zipFile}`);
  } catch (err) {
    console.log(`📁 Folder '${folder}' created (run 'zip -r ${zipFile} ${folder}' if zip tool is not in PATH).`);
  }
}

console.log('\n🎉 Done! All 4 separate ZIP files are ready in your current directory.');