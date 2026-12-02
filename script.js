// [JS-01] Mobil menü: açma/kapatma durumunu ve menüdeki bağlantıları kontrol eder.
// Mobil menünün açma butonunu ve açılır menü alanını HTML sayfasından bulur.
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");

if (menuToggle && mainNav) {
  // Butona basıldığında mevcut durum tersine çevrilir.
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    // Erişilebilirlik durumu menünün açık mı kapalı mı olduğunu bildirir.
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Menüyü aç" : "Menüyü kapat");
    // CSS içindeki is-open sınıfını ekleyip menü görünürlüğünü değiştirir.
    mainNav.classList.toggle("is-open", !isOpen);
  });

  // Mobilde bir menü bağlantısına basınca menü otomatik olarak kapanır.
  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Menüyü aç");
      mainNav.classList.remove("is-open");
    });
  });
}

// [JS-02] Alt bilgi yılını ziyaret edilen tarihten otomatik olarak alır.
// Bu ifade, alt bilgideki yılın elle değiştirilmesini önler.
const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

// [JS-03] İletişim formu ve başarı penceresini ekrandan seçer.
const ideaForm = document.querySelector("#idea-form");
const ideaSuccessDialog = document.querySelector("#idea-success-dialog");

// Başarı penceresindeki bütün kapatma butonlarına kapatma işlevi verir.
ideaSuccessDialog?.querySelectorAll("[data-close-success-dialog]").forEach((button) => {
  button.addEventListener("click", () => ideaSuccessDialog.close());
});

// Kullanıcı pencerenin dışına tıklarsa pencereyi kapatır.
ideaSuccessDialog?.addEventListener("click", (event) => {
  if (event.target === ideaSuccessDialog) ideaSuccessDialog.close();
});

// [JS-04] Form verilerini JSON'a çevirip FormSubmit servisinde e-posta olarak gönderir.
if (ideaForm) {
  // Gönderim durum mesajını ve gönderim düğmesini değişkenlere atar.
  const status = document.querySelector("#idea-form-status");
  const submitButton = ideaForm.querySelector('button[type="submit"]');

  // Varsayılan form gönderimini engelleyip veriyi JavaScript ile işler.
  ideaForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    // Çift tıklamayı önlemek için düğme gönderim sırasında pasif yapılır.
    if (submitButton) submitButton.disabled = true;
    if (status) status.textContent = "Mesajınız gönderiliyor…";

    try {
      // Formdaki name değerlerine göre veriler JSON nesnesine dönüştürülür.
      const formData = Object.fromEntries(new FormData(ideaForm));
      formData._subject = `AutoLocker - Fikir paylaşımı: ${formData.name}`;

      // [JS-04A] Test modu: "test" bilgileriyle demo mesajı gönderilmeden başarı ekrani açilir.
      const normalizedName = String(formData.name || "").trim().toLowerCase();
      const normalizedEmail = String(formData.email || "").trim().toLowerCase();
      const isTestSubmission = normalizedName === "test"
        || normalizedEmail.startsWith("test")
        || normalizedEmail === "test@mail.com";

      if (isTestSubmission) {
        ideaForm.reset();
        if (status) status.textContent = "Test modunda demo başarı ekranı gösterildi.";
        if (ideaSuccessDialog && typeof ideaSuccessDialog.showModal === "function") {
          ideaSuccessDialog.showModal();
        }
      } else {
      // Veriler FormSubmit servisinde e-posta olarak gönderilir.
        const response = await fetch("https://formsubmit.co/ajax/gelenfikirler@gmail.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify(formData)
        });
        // Sunucudan dönen yanıt başarılı veya hatalı olarak kontrol edilir.
        const result = await response.json();

        if (!response.ok || (result.success !== "true" && result.success !== true)) {
          throw new Error(`FormSubmit returned HTTP ${response.status}: ${result.message || "Submission failed"}`);
        }

        // Başarılı gönderimden sonra form alanlarını temizler.
        ideaForm.reset();
        if (status) status.textContent = "Mesajınız başarıyla gönderilmiştir.";
        // Tarayıcı native dialog özelliğini destekliyorsa başarı penceresi açılır.
        if (ideaSuccessDialog && typeof ideaSuccessDialog.showModal === "function") {
          ideaSuccessDialog.showModal();
        }
      }
    } catch (error) {
      // Sorun çıktıysa teknik detay konsola yazılır; kullanıcıya anlaşılır mesaj gösterilir.
      console.error("Contact form submission failed.", error);
      if (status) status.textContent = "Mesaj gönderilemedi. Lütfen daha sonra tekrar deneyin.";
    } finally {
      // İşlem başarılı ya da hatalı bitsin gönderim düğmesini tekrar aktif eder.
      if (submitButton) submitButton.disabled = false;
    }
  });
}

// [JS-05] Galeri kartlarını çoğaltarak kesintisiz kayan bir şerit oluşturur.
const galleryCarousel = document.querySelector(".gallery-carousel");
const gallerySlider = document.querySelector(".gallery-slider");
const galleryTrack = document.querySelector(".gallery-track");
const galleryGrid = galleryTrack?.querySelector(".gallery-grid");

if (galleryCarousel && gallerySlider && galleryTrack && galleryGrid) {
  // Sonsuz kayan görünüm için kartlar ilk grup olarak çoğaltılır.
  const duplicate = galleryGrid.cloneNode(true);
  duplicate.setAttribute("aria-hidden", "true");
  galleryTrack.append(duplicate);
  galleryCarousel.classList.add("is-ready");

  const previousButton = galleryCarousel.querySelector(".gallery-prev");
  const nextButton = galleryCarousel.querySelector(".gallery-next");
  const toggleButton = galleryCarousel.querySelector(".gallery-toggle");

  // Duraklatma durumunu hem CSS'e hem buton açıklamalarına uygular.
  const setGalleryPaused = (isPaused) => {
    galleryCarousel.classList.toggle("is-paused", isPaused);
    toggleButton?.setAttribute("aria-pressed", String(isPaused));
    toggleButton?.setAttribute("aria-label", isPaused ? "Galeriyi devam ettir" : "Galeriyi durdur");
    if (toggleButton) toggleButton.textContent = isPaused ? "▶" : "Ⅱ";
  };

  const moveGallery = (direction) => {
    // Galeri animasyonunun animasyon nesnesini alır.
    const trackAnimation = galleryTrack.getAnimations()[0];
    if (!trackAnimation) return;

    const duration = Number(trackAnimation.effect.getTiming().duration);
    const cardCount = galleryGrid.querySelectorAll(".gallery-card").length;
    const currentTime = Number(trackAnimation.currentTime) || 0;
    // Bir kart genişliği kadar ilerleyip sonraki veya önceki karta geçer.
    const nextTime = ((currentTime + direction * duration / cardCount) % duration + duration) % duration;
    trackAnimation.currentTime = nextTime;
    setGalleryPaused(true);
  };

  previousButton?.addEventListener("click", () => moveGallery(-1));
  nextButton?.addEventListener("click", () => moveGallery(1));

  // Duraklatma butonu mevcut durumu tersine çevirir.
  toggleButton?.addEventListener("click", () => {
    setGalleryPaused(!galleryCarousel.classList.contains("is-paused"));
  });
}

// [JS-06] Proje ilkeleri kartlarını çoğaltır ve ileri/geri/durdur butonlarını bağlar.
const principlesCarousel = document.querySelector("#principles-carousel");
const principlesTrack = principlesCarousel?.querySelector(".principles");
const principlesProgress = principlesCarousel?.querySelector(".principles-progress");
const principlesToggle = document.querySelector(".principles-toggle");
const principlesHint = document.querySelector(".principles-hint");
const principlesPrevious = document.querySelector(".principles-prev");
const principlesNext = document.querySelector(".principles-next");

if (principlesCarousel && principlesTrack && principlesProgress && principlesToggle
  && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  // Kart listesini birbirini takip eden sonsuz akış için kopyalar.
  principlesTrack.querySelectorAll(".principle").forEach((card) => {
    const duplicate = card.cloneNode(true);
    duplicate.setAttribute("aria-hidden", "true");
    duplicate.querySelectorAll("a, button, input, select, textarea, [tabindex]").forEach((element) => {
      element.setAttribute("tabindex", "-1");
    });
    principlesTrack.append(duplicate);
  });
  principlesCarousel.classList.add("is-ready");

  // Kart akışını durdurur veya devam ettirir ve buton metnini günceller.
  const setPaused = (isPaused) => {
    principlesCarousel.classList.toggle("is-paused", isPaused);
    principlesToggle.setAttribute("aria-pressed", String(isPaused));
    principlesToggle.setAttribute("aria-label", isPaused ? "Kart akışını başlat" : "Kart akışını durdur");
    principlesToggle.textContent = isPaused ? "▶" : "Ⅱ";
    if (principlesHint) principlesHint.textContent = isPaused ? "Akış duraklatıldı" : "Okumak için akışı duraklat";
  };

  const movePrinciples = (direction) => {
    // Hem kart animasyonunu hem ilerleme çizgisini aynı anda konumlandırır.
    const trackAnimation = principlesTrack.getAnimations()[0];
    const progressAnimation = principlesProgress.getAnimations()[0];
    if (!trackAnimation || !progressAnimation) return;

    const duration = Number(trackAnimation.effect.getTiming().duration);
    const cardCount = principlesTrack.querySelectorAll(".principle:not([aria-hidden='true'])").length;
    const currentTime = Number(trackAnimation.currentTime) || 0;
    const nextTime = ((currentTime + direction * duration / cardCount) % duration + duration) % duration;
    trackAnimation.currentTime = nextTime;
    progressAnimation.currentTime = nextTime;
    setPaused(true);
  };

  principlesPrevious.addEventListener("click", () => movePrinciples(-1));
  principlesNext.addEventListener("click", () => movePrinciples(1));
  principlesToggle.addEventListener("click", () => {
    setPaused(!principlesCarousel.classList.contains("is-paused"));
  });
}
