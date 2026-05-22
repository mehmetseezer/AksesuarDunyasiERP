# Nexus ERP - Transaction Reversal (Geri Alma) Mimari ve Uygulama Planı

Bu dosya, Nexus ERP sisteminde kullanıcı hatalarını (örneğin yanlış cari ödemesi, hatalı fatura girişi veya yanlış satış) engellemek ve Microsoft Office programlarındaki gibi **Ctrl+Z (Geri Al)** veya arayüzdeki **"Geri Al"** toast bildirimleri ile işlemleri tersine çevirebilmek için tasarlanan **Transaction Reversal Architecture** mimarisini ve gerçekleştirilen/yapılacak adımları detaylandırmaktadır.

---

## 🚀 1. Mimari Genel Bakış (Architecture Overview)

Finansal ve operasyonel verilerin yönetildiği ERP sistemlerinde işlemlerin kalıcı olarak silinmesi (`DELETE`) veya doğrudan güncellenmesi (`UPDATE`) muhasebe ve denetim izi (Audit Trail) ilkelerine aykırıdır. Bu nedenle Nexus ERP'de **Event Sourcing + Saga + State Machine** hibriti bir yapı kurulmaktadır:

1.  **Event Store (Olay Deposu):** Yapılan her geri alınabilir işlem (`SALE_CREATE`, `PURCHASE_CREATE`, `SUPPLIER_PAYMENT`, `CUSTOMER_PAYMENT`, `EXPENSE_CREATE`) sisteme kaydedilirken `EventStore` tablosuna bir log satırı olarak yazılır.
2.  **Grace Period (10 Saniyelik Tolerans Süresi):** İşlem başarıyla kaydedildiğinde, frontend tarafında kullanıcıya 10 saniyelik bir geri sayım barındıran toast gösterilir. Bu süre zarfında kullanıcı `Ctrl+Z` tuşuna basarak veya butona tıklayarak işlemi geri alabilir.
3.  **Compensating Transactions (Dengeleyici İşlemler):** Geri alma isteği tetiklendiğinde veritabanı yedeğine geri dönülmez; bunun yerine işlemin finansal, stok ve bakiye etkilerini sıfırlayacak olan **Ters Kayıt (Compensating Transaction)** transaksiyonel olarak çalıştırılır.
4.  **Explicit Payment Allocation (Kesin Ödeme Tahsisatları):** Alım ve satımlara yapılan ödemelerin LIFO (Son Giren İlk Çıkar) mantığı gibi tahminlerle değil, kesin ilişkisel kayıtlarla (`PurchasePaymentAllocation` ve `CustomerPaymentAllocation`) tutulması sağlanarak cari veri bozulmalarının önüne geçilir.

---

## 🛠️ 2. Tamamlanan Adımlar (What Has Been Done)

### A. Veritabanı Şeması Güncellemeleri (`schema.prisma`)
Geri alma mimarisi ve kesin eşleşmeler için [schema.prisma](file:///c:/Users/mehme/OneDrive/Desktop/Nexus/server/prisma/schema.prisma) dosyası güncellenmiştir:
*   **`EventStore` Tablosu:**
    *   Hangi kullanıcının hangi şirkette, hangi işlem türüyle (`aggregate_type`), hangi ID'li kaydı oluşturduğunu ve işlemin orijinal payload'ını JSON formatında saklar.
    *   İşlemlerin iptal durumunu (`event_type: 'REVERSED'`) takip eder.
*   **`PurchasePaymentAllocation` Tablosu:**
    *   Bir tedarikçi ödemesinin (`CashTransaction`) tam olarak hangi alım faturasından (`Purchase`) ne kadar düşüm yaptığını kuruşu kuruşuna kaydeder.
*   **`CustomerPaymentAllocation` Tablosu:**
    *   Bir müşteri tahsilatının / ödemesinin (`CashTransaction`) hangi satış faturasını (`Sale`) ne kadar kapattığını kaydeder.

### B. Veritabanı Güncelleme ve Kod Üretimi (DB Push & Client Gen)
*   MySQL veritabanı şeması `npx prisma db push` ile güncellenmiş ve ilişkiler veritabanı düzeyinde yansıtılmıştır.
*   `npx prisma generate` komutu çalıştırılarak Prisma Client kodları yeniden üretilmiş ve backend geliştirilmeye hazır hale getirilmiştir.

---

## 📅 3. Sıradaki Adımlar (Next Steps & Implementation Guide)

Mimariyi tamamen ayağa kaldırmak için aşağıdaki modül ve servisler geliştirilecektir:

### A. Backend Geliştirmeleri (NestJS)

#### 1. Reversal Modülü (`server/src/reversal/`)
*   **`ReversalService`:** `POST /reversals/undo` endpoint'ine gelen istekleri karşılayacaktır.
    *   En son eklenen veya gönderilen `correlation_id` / `event_id` değerine sahip `EventStore` kaydını bulur.
    *   İşlemin 10 saniyelik grace period süresini aşmadığını doğrular.
    *   İlgili alt servisi (Örn: `SaleService.cancel`, `SupplierService.cancelSupplierPayment`) çağırarak işlemi veritabanında transaksiyonel olarak tersine çevirir.
    *   İptal edilen `EventStore` kaydının durumunu `'REVERSED'` olarak işaretler.

#### 2. Tedarikçi Servisi Güncellemesi (`supplier.service.ts`)
*   `paySupplier` fonksiyonu, yapılan ödemeyi doğrudan cari hesaptan düşmek yerine, borçlu alım faturalarını tarayarak `PurchasePaymentAllocation` tablosuna kayıt atacaktır.
*   `cancelSupplierPayment` fonksiyonu LIFO tahminlemesi yerine `PurchasePaymentAllocation` tablosundaki gerçek kayıtları okuyarak ilgili alım faturalarının ödenen tutarlarını eski haline getirecek ve kasayı ters kayıtla düzeltecektir.

#### 3. Müşteri Servisi Güncellemesi (`customer.service.ts`)
*   `receivePayment` ve ilişkili fonksiyonlar, tahsilat yapıldığında hangi satış faturalarını kapattığını `CustomerPaymentAllocation` tablosuna kaydedecektir.
*   `cancelCustomerPayment` metodu eklenerek, müşteri ödemesinin iptalinde bu tahsisat tabloları üzerinden fatura paid_amount'ları kuruşu kuruşuna geri yüklenecektir.

### B. Frontend Geliştirmeleri (React / Next.js)

#### 1. Global `UndoContext.tsx` (`client/contexts/UndoContext.tsx`)
*   Uygulama genelinde yapılan son işlemleri (satış, ödeme, gider vb.) bir kuyrukta (`undoStack`) tutacaktır.
*   Pencere genelinde `keydown` event'lerini dinleyerek, kullanıcı **`Ctrl+Z`** kombinasyonuna bastığında kuyruktaki en son işlemi `/reversals/undo` endpoint'ine göndererek iptal edecektir.
*   `pushUndoAction` metodu ile formların başarılı kayıt işlemlerinde kuyruğa yeni bir aksiyon eklenmesini sağlayacaktır.

#### 2. `UndoToast.tsx` Bileşeni (`client/components/ui/undo-toast.tsx`)
*   Minimal, modern ve dairesel geri sayım animasyonuna (10 saniye) sahip bir toast bildirim bileşeni.
*   Kullanıcıya *"Satış Gerçekleşti. Geri Al (8s)"* gibi bilgi verip tıklama durumunda yükleniyor animasyonuna geçerek işlemi backend'de iptal edecektir.

#### 3. API Entegrasyonları
*   **Satış Ekranı:** Satış gerçekleştikten sonra `pushUndoAction` çağrılarak ekranda toast tetiklenecektir.
*   **Alım Ekranı & Tedarikçi Ödemesi:** Başarılı kayıtlardan sonra geri alma tetiği kuyruğa eklenecektir.

---

## 🧪 4. Doğrulama Senaryoları (Verification Plan)

### Manuel Test Adımları
1.  **Satış Yapma & Ctrl+Z:**
    *   Satış ekranından bir satış kaydedilecek.
    *   Alt kısımda çıkan bildirim sırasında klavyeden `Ctrl+Z` tuşlarına basılacak.
    *   İşlemin iptal edildiği, kasadaki tutarın geri düştüğü ve ürünlerin stoğa geri eklendiği doğrulanacak.
2.  **Tedarikçi Ödemesi & Rastgele İptal:**
    *   Bir tedarikçinin 3 farklı faturasına sırayla ödemeler yapılacak.
    *   Yapılan bu ödemelerden ortadaki ödeme iptal edilecek.
    *   LIFO kullanılmadığı için sadece o ödemenin kapattığı faturanın borcunun açıldığı, diğer faturaların ödeme durumlarının korunduğu gözlemlenecek (Veri tutarlılığı kontrolü).
3.  **Grace Period Zaman Aşımı:**
    *   Bir gider kaydedilecek, 10 saniye beklenecek.
    *   Toast kaybolduktan sonra `Ctrl+Z` tuşunun veya geri alma butonunun işlem yapmadığı, verinin kalıcı olarak korunduğu teyit edilecek.
