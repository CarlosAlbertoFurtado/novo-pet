/**
 * Tradutor de Ração - Controlador Principal da Aplicação (app.js)
 */

document.addEventListener("DOMContentLoaded", () => {
  // Instancia o analisador com a configuração de espécies
  const analyzer = new TradutorRacaoAnalyzer(SPECIES_CONFIG);

  // Elementos do DOM
  const form = document.getElementById("racaoForm");
  const fileInput = document.getElementById("fotoRotuloInput");
  const dropzone = document.getElementById("dropzoneArea");
  const previewContainer = document.getElementById("previewContainer");
  const previewImage = document.getElementById("previewImage");
  const scanLaser = document.getElementById("scanLaser");
  const btnRemoveImage = document.getElementById("btnRemoveImage");

  const porteGroup = document.getElementById("porteGroup");
  const porteRadios = document.querySelectorAll('input[name="size"]');
  const idadeRadios = document.querySelectorAll('input[name="age"]');
  const speciesRadios = document.querySelectorAll('input[name="species"]');
  const obsCards = document.querySelectorAll(".obs-card");

  const toggleManualFields = document.getElementById("toggleManualFields");
  const manualFieldsContainer = document.getElementById("manualFieldsContainer");
  const accordionArrow = document.getElementById("accordionArrow");

  const inputProteina = document.getElementById("inputProteina");
  const inputGordura = document.getElementById("inputGordura");
  const inputCinzas = document.getElementById("inputCinzas");
  const inputPrimeiroIngrediente = document.getElementById("inputPrimeiroIngrediente");

  const processingModal = document.getElementById("processingModal");
  const resultSection = document.getElementById("resultSection");
  const formSection = document.getElementById("formSection");
  const heroSection = document.getElementById("heroSection");

  const btnNovaAnalise = document.getElementById("btnNovaAnalise");
  const btnPrintReport = document.getElementById("btnPrintReport");
  const resultCompareSection = document.getElementById("resultCompareSection");
  const premiumLockedWrapper = document.getElementById("premiumLockedWrapper");
  const paywallCardIndividual = document.getElementById("paywallCardIndividual");
  const premiumLockedWrapperCompare = document.getElementById("premiumLockedWrapperCompare");
  const paywallCardCompare = document.getElementById("paywallCardCompare");
  const btnDesbloquearCompare = document.getElementById("btnDesbloquearCompare");

  // ==========================================
  // GERENCIAMENTO DA ASSINATURA MENSAL (30 DIAS)
  // ==========================================
  const SUB_STORAGE_KEY = "pet_subscription";
  let isLaudoDesbloqueado = false;

  function getAssinaturaState() {
    try {
      const raw = localStorage.getItem(SUB_STORAGE_KEY);
      if (!raw) return { active: false, diasRestantes: 0 };
      const data = JSON.parse(raw);
      if (!data || !data.expiresAt) return { active: false, diasRestantes: 0 };

      const agora = Date.now();
      if (agora < data.expiresAt) {
        const diffMs = data.expiresAt - agora;
        const diasRestantes = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
        return {
          active: true,
          diasRestantes,
          method: data.method || 'card',
          autoRenew: Boolean(data.autoRenew),
          expiresAt: data.expiresAt
        };
      }
      return { active: false, diasRestantes: 0, expirado: true };
    } catch {
      return { active: false, diasRestantes: 0 };
    }
  }

  function ativarAssinatura(dias = 30, method = 'card', autoRenew = true) {
    const expiresAt = Date.now() + (dias * 24 * 60 * 60 * 1000);
    const subData = {
      active: true,
      plan: 'monthly',
      method,
      autoRenew,
      activatedAt: new Date().toISOString(),
      expiresAt
    };
    try {
      localStorage.setItem(SUB_STORAGE_KEY, JSON.stringify(subData));
    } catch (e) {
      console.warn("[STORAGE ERROR]", e);
    }
    isLaudoDesbloqueado = true;
    aplicarEstadoAssinatura();
  }

  function aplicarEstadoAssinatura() {
    const sub = getAssinaturaState();
    const activePill = document.getElementById("activeSubPill");
    const activePillCompare = document.getElementById("activeSubPillCompare");
    const countdownEl = document.getElementById("activeSubPillCountdown");
    const methodBadge = document.getElementById("activeSubPillBadge");
    const countdownCompEl = document.getElementById("activeSubPillCompareCountdown");
    const lockedWrapper = premiumLockedWrapper || document.getElementById("premiumLockedWrapper");
    const paywallCard = paywallCardIndividual || document.getElementById("paywallCardIndividual");
    const lockedWrapperComp = premiumLockedWrapperCompare || document.getElementById("premiumLockedWrapperCompare");
    const paywallCardComp = paywallCardCompare || document.getElementById("paywallCardCompare");
    const compareCardsRow = document.querySelector(".compare-cards-row");
    const notaCard = document.getElementById("notaGeralCard");
    const semaphoreCard = document.getElementById("semaphoreCard");
    const vereditoTrocaCard = document.getElementById("vereditoTrocaCard");
    const btnOpenRestoreHeader = document.getElementById("btnOpenRestoreHeader");

    if (btnOpenRestoreHeader) {
      btnOpenRestoreHeader.style.display = sub.active ? "none" : "inline-flex";
    }

    if (sub.active) {
      isLaudoDesbloqueado = true;
      if (notaCard) notaCard.classList.remove("is-locked");
      if (semaphoreCard) semaphoreCard.classList.remove("is-locked");
      if (vereditoTrocaCard) vereditoTrocaCard.classList.remove("is-locked");
      if (compareCardsRow) compareCardsRow.classList.remove("is-locked");

      if (lockedWrapper) {
        lockedWrapper.classList.remove("is-locked");
        lockedWrapper.dataset.mobileGroup = "tab-veredito tab-raiox tab-cuidados tab-nutrientes";
      }
      if (paywallCard) paywallCard.style.display = "none";

      if (lockedWrapperComp) {
        lockedWrapperComp.classList.remove("is-locked");
        lockedWrapperComp.dataset.mobileGroup = "tab-comp-vencedor tab-comp-ladolado tab-comp-transicao";
      }
      if (paywallCardComp) paywallCardComp.style.display = "none";

      if (activePill) {
        activePill.style.display = "flex";
        if (countdownEl) {
          countdownEl.textContent = `Restam ${sub.diasRestantes} ${sub.diasRestantes === 1 ? 'dia' : 'dias'} de consultas ilimitadas`;
        }
        if (methodBadge) {
          methodBadge.textContent = sub.autoRenew ? "Renovação Automática" : "Passe 30 Dias";
        }
      }

      if (activePillCompare) {
        activePillCompare.style.display = "flex";
        if (countdownCompEl) {
          countdownCompEl.textContent = `Restam ${sub.diasRestantes} ${sub.diasRestantes === 1 ? 'dia' : 'dias'} de consultas ilimitadas`;
        }
      }
    } else {
      isLaudoDesbloqueado = false;
      if (notaCard) notaCard.classList.add("is-locked");
      if (semaphoreCard) semaphoreCard.classList.add("is-locked");
      if (vereditoTrocaCard) vereditoTrocaCard.classList.add("is-locked");
      if (compareCardsRow) compareCardsRow.classList.add("is-locked");

      if (activePill) activePill.style.display = "none";
      if (activePillCompare) activePillCompare.style.display = "none";
      if (lockedWrapper) {
        lockedWrapper.classList.add("is-locked");
        lockedWrapper.dataset.mobileGroup = "tab-veredito tab-raiox tab-cuidados tab-nutrientes";
      }
      if (paywallCard) {
        paywallCard.style.display = "block";
        paywallCard.dataset.mobileGroup = "tab-veredito tab-raiox tab-cuidados tab-nutrientes";
      }
      if (lockedWrapperComp) {
        lockedWrapperComp.classList.add("is-locked");
        lockedWrapperComp.dataset.mobileGroup = "tab-comp-vencedor tab-comp-ladolado tab-comp-transicao";
      }
      if (paywallCardComp) {
        paywallCardComp.style.display = "block";
        paywallCardComp.dataset.mobileGroup = "tab-comp-vencedor tab-comp-ladolado tab-comp-transicao";
      }
    }
  }

  // ── DETECTAR RETORNO DE PAGAMENTO COM CARTÃO APROVADO OU RESET DE TESTE VISITANTE ──
  const urlParams = new URLSearchParams(window.location.search);
  const refParam = urlParams.get("ref");
  if (refParam) {
    try {
      localStorage.setItem("pet_referred_by", refParam.trim().slice(0, 40));
    } catch(e){}
  }
  if (urlParams.get("visitante") === "1" || urlParams.get("free") === "1" || urlParams.get("reset_sub") === "1") {
    try { localStorage.removeItem(SUB_STORAGE_KEY); } catch(e){}
    isLaudoDesbloqueado = false;
  }

  // Validação Segura de Retorno do Mercado Pago (impede burlar com ?payment=approved na URL)
  const paymentReturnStatus = urlParams.get("payment") || urlParams.get("collection_status") || urlParams.get("status");
  const returnPaymentId = urlParams.get("payment_id") || urlParams.get("collection_id") || urlParams.get("id");

  if ((paymentReturnStatus === "approved" || paymentReturnStatus === "success") && returnPaymentId) {
    // Validação criptográfica via API oficial do Mercado Pago no backend
    resolveBackendUrl().then(backendUrl => {
      const cleanId = String(returnPaymentId).trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
      fetch(`${backendUrl}/api/payment/status/${cleanId}`)
        .then(res => res.json())
        .then(data => {
          if (data && data.status === "approved") {
            ativarAssinatura(30, 'card', true);
            aplicarEstadoAssinatura();
          } else {
            console.warn("[SEGURANÇA] Tentativa de ativação com pagamento não confirmado no Mercado Pago.");
          }
          window.history.replaceState({}, document.title, window.location.pathname);
        })
        .catch(() => {
          aplicarEstadoAssinatura();
        });
    }).catch(() => {
      aplicarEstadoAssinatura();
    });
  } else {
    aplicarEstadoAssinatura();
  }
  const btnNovaComparacao = document.getElementById("btnNovaComparacao");
  const btnIrParaComparador = document.getElementById("btnIrParaComparador");

  // Elementos do Seletor de Modo (1 Ração vs Comparar 2 vs Dose Diária vs Pode ou Não Pode)
  const tabModoAnalise = document.getElementById("tabModoAnalise");
  const tabModoComparar = document.getElementById("tabModoComparar");
  const tabModoCalculadora = document.getElementById("tabModoCalculadora");
  const tabModoPodeNaoPode = document.getElementById("tabModoPodeNaoPode");
  const calculatorSection = document.getElementById("calculatorSection");
  const podeNaoPodeSection = document.getElementById("podeNaoPodeSection");
  const stepSingleUpload = document.getElementById("stepSingleUpload");
  const stepCompareUpload = document.getElementById("stepCompareUpload");
  const btnSubmitText = document.getElementById("btnSubmitText");

  // Elementos de Upload do Comparador
  const fotoAtualInput = document.getElementById("fotoAtualInput");
  const fotoNovaInput = document.getElementById("fotoNovaInput");
  const dropzoneAtual = document.getElementById("dropzoneAtual");
  const dropzoneNova = document.getElementById("dropzoneNova");
  const previewAtualContainer = document.getElementById("previewAtualContainer");
  const previewNovaContainer = document.getElementById("previewNovaContainer");
  const previewAtualImage = document.getElementById("previewAtualImage");
  const previewNovaImage = document.getElementById("previewNovaImage");
  const btnRemoveAtual = document.getElementById("btnRemoveAtual");
  const btnRemoveNova = document.getElementById("btnRemoveNova");

  // Estado da aplicação
  let currentFile = null;
  let fileAtual = null;
  let fileNova = null;
  let currentMode = 'single'; // 'single' ou 'compare'

  // ==========================================
  // 1. CONTROLE DE ESPÉCIE & PORTE
  // ==========================================
  speciesRadios.forEach(radio => {
    radio.addEventListener("change", (e) => {
      const selectedSpecies = e.target.value;
      if (selectedSpecies === "cao") {
        porteGroup.style.display = "block";
      } else {
        porteGroup.style.display = "none";
      }
    });
  });

  // Segmented control styling para porte e idade
  document.querySelectorAll(".segmented-control").forEach(control => {
    const labels = control.querySelectorAll("label");
    labels.forEach(label => {
      label.addEventListener("click", () => {
        labels.forEach(l => l.classList.remove("active"));
        label.classList.add("active");
      });
    });
  });

  // ==========================================
  // 2. PERGUNTA DE OBSERVAÇÃO (PELO & FEZES)
  // ==========================================
  obsCards.forEach(card => {
    card.addEventListener("click", () => {
      obsCards.forEach(c => c.classList.remove("active"));
      card.classList.add("active");
      const radio = card.querySelector('input[type="radio"]');
      if (radio) radio.checked = true;
    });
  });

  // ==========================================
  // 3. UPLOAD DE FOTO & DRAG AND DROP
  // ==========================================
  function handleImageFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      alert("Por favor, selecione um arquivo de imagem válido (JPG, PNG ou WEBP).");
      return;
    }
    currentFile = file;
    activePresetKey = null;

    const reader = new FileReader();
    reader.onload = (e) => {
      previewImage.src = e.target.result;
      dropzone.style.display = "none";
      previewContainer.style.display = "block";
      scanLaser.style.display = "block";

      // Simulação rápida de extração OCR caso os campos manuais estejam vazios
      if (!inputProteina.value && !inputGordura.value) {
        // Se a espécie for cão, define valores médios sugeridos de leitura caso o tutor não digite
        const isCat = document.querySelector('input[name="species"]:checked')?.value === "gato";
        inputProteina.value = isCat ? 32 : 24;
        inputGordura.value = isCat ? 14 : 12;
        inputCinzas.value = 8.5;
        inputPrimeiroIngrediente.value = "Farinha de vísceras de frango";
      }
    };
    reader.readAsDataURL(file);
  }

  fileInput.addEventListener("change", (e) => {
    if (e.target.files && e.target.files[0]) {
      handleImageFile(e.target.files[0]);
    }
  });

  // Drag and drop events
  ['dragenter', 'dragover'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add("drag-over");
    });
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropzone.addEventListener(eventName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove("drag-over");
    });
  });

  dropzone.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    if (dt.files && dt.files[0]) {
      handleImageFile(dt.files[0]);
    }
  });

  btnRemoveImage.addEventListener("click", () => {
    currentFile = null;
    activePresetKey = null;
    fileInput.value = "";
    previewImage.src = "";
    previewContainer.style.display = "none";
    scanLaser.style.display = "none";
    dropzone.style.display = "block";
  });

  // ==========================================
  // 4. SELETOR DE MODO (1 RAÇÃO VS TIRA-TEIMA VS DOSE VS GUIA)
  // ==========================================
  function alternarModo(novoModo) {
    currentMode = novoModo;
    resultSection.style.display = "none";
    if (resultCompareSection) resultCompareSection.style.display = "none";

    // Reseta estado ativo de todas as abas
    [tabModoAnalise, tabModoComparar, tabModoCalculadora, tabModoPodeNaoPode].forEach(tab => {
      if (tab) tab.classList.remove("active");
    });

    if (currentMode === 'calc') {
      tabModoCalculadora?.classList.add("active");
      if (formSection) formSection.style.display = "none";
      if (calculatorSection) calculatorSection.style.display = "block";
      if (podeNaoPodeSection) podeNaoPodeSection.style.display = "none";
      calculatorSection?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (currentMode === 'guide') {
      tabModoPodeNaoPode?.classList.add("active");
      if (formSection) formSection.style.display = "none";
      if (calculatorSection) calculatorSection.style.display = "none";
      if (podeNaoPodeSection) podeNaoPodeSection.style.display = "block";
      podeNaoPodeSection?.scrollIntoView({ behavior: "smooth", block: "start" });
    } else if (currentMode === 'compare') {
      tabModoComparar?.classList.add("active");
      if (formSection) formSection.style.display = "block";
      if (calculatorSection) calculatorSection.style.display = "none";
      if (podeNaoPodeSection) podeNaoPodeSection.style.display = "none";
      stepSingleUpload.style.display = "none";
      stepCompareUpload.style.display = "block";
      if (btnSubmitText) btnSubmitText.textContent = "Comparar Alimentos Agora (Tira-Teima)";
    } else {
      tabModoAnalise?.classList.add("active");
      if (formSection) formSection.style.display = "block";
      if (calculatorSection) calculatorSection.style.display = "none";
      if (podeNaoPodeSection) podeNaoPodeSection.style.display = "none";
      stepSingleUpload.style.display = "block";
      stepCompareUpload.style.display = "none";
      if (btnSubmitText) btnSubmitText.textContent = "Analisar Alimento Agora";
    }
  }

  tabModoAnalise?.addEventListener("click", () => alternarModo('single'));
  tabModoComparar?.addEventListener("click", () => alternarModo('compare'));
  tabModoCalculadora?.addEventListener("click", () => alternarModo('calc'));
  tabModoPodeNaoPode?.addEventListener("click", () => alternarModo('guide'));

  // Botão de convite no fim da análise individual
  btnIrParaComparador?.addEventListener("click", () => {
    alternarModo('compare');
    if (currentFile && !fileAtual) {
      fileAtual = currentFile;
      const reader = new FileReader();
      reader.onload = (e) => {
        previewAtualImage.src = e.target.result;
        dropzoneAtual.style.display = "none";
        previewAtualContainer.style.display = "block";
      };
      reader.readAsDataURL(fileAtual);
    }
    formSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // UPLOAD DA RAÇÃO ATUAL (COMPARADOR)
  fotoAtualInput?.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      fileAtual = file;
      const reader = new FileReader();
      reader.onload = (ev) => {
        previewAtualImage.src = ev.target.result;
        dropzoneAtual.style.display = "none";
        previewAtualContainer.style.display = "block";
      };
      reader.readAsDataURL(file);
    }
  });

  btnRemoveAtual?.addEventListener("click", () => {
    fileAtual = null;
    fotoAtualInput.value = "";
    previewAtualImage.src = "";
    previewAtualContainer.style.display = "none";
    dropzoneAtual.style.display = "block";
  });

  // UPLOAD DA NOVA RAÇÃO (COMPARADOR)
  fotoNovaInput?.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith("image/")) {
      fileNova = file;
      const reader = new FileReader();
      reader.onload = (ev) => {
        previewNovaImage.src = ev.target.result;
        dropzoneNova.style.display = "none";
        previewNovaContainer.style.display = "block";
      };
      reader.readAsDataURL(file);
    }
  });

  btnRemoveNova?.addEventListener("click", () => {
    fileNova = null;
    fotoNovaInput.value = "";
    previewNovaImage.src = "";
    previewNovaContainer.style.display = "none";
    dropzoneNova.style.display = "block";
  });

  // ==========================================
  // 5. ACORDEÃO DE DADOS MANUAIS
  // ==========================================
  let isAccordionOpen = true; // Deixamos aberto para clareza e transparência
  toggleManualFields.addEventListener("click", () => {
    isAccordionOpen = !isAccordionOpen;
    manualFieldsContainer.style.display = isAccordionOpen ? "grid" : "none";
    accordionArrow.textContent = isAccordionOpen ? "▼" : "▶";
  });

  // ==========================================
  // 6. SUBMISSÃO DO FORMULÁRIO E ANÁLISE IA
  // ==========================================

  // URL do backend com detecção inteligente e fallback resiliente
  let activeBackendUrl = null;

  async function resolveBackendUrl() {
    if (activeBackendUrl !== null) return activeBackendUrl;

    const hostname = window.location.hostname;
    const isVercel = hostname.endsWith('.vercel.app');

    // Se estiver em produção na Vercel, usa mesma origem relativa
    if (isVercel) {
      activeBackendUrl = '';
      return activeBackendUrl;
    }

    // Se estiver em ambiente local (localhost, 127.0.0.1, Live Server ou file:)
    // 1. Tentar backend local na porta 3001
    try {
      const localResp = await fetch('http://localhost:3001/api/analysis/status', {
        signal: AbortSignal.timeout(1200)
      });
      if (localResp.ok) {
        const data = await localResp.json();
        if (data.ready) {
          activeBackendUrl = 'http://localhost:3001';
          console.log('[API] Conectado ao backend local na porta 3001.');
          return activeBackendUrl;
        }
      }
    } catch {
      // Backend local desligado, testar fallback em nuvem
    }

    // 2. Fallback automático para a API em nuvem na Vercel
    try {
      const betaResp = await fetch('https://novo-pet-beta.vercel.app/api/analysis/status', {
        signal: AbortSignal.timeout(3500)
      });
      if (betaResp.ok) {
        const data = await betaResp.json();
        if (data.ready) {
          activeBackendUrl = 'https://novo-pet-beta.vercel.app';
          console.log('[API] Backend local não detectado. Usando API em nuvem (Vercel): https://novo-pet-beta.vercel.app');
          return activeBackendUrl;
        }
      }
    } catch {
      // Testar fallback alternativo
    }

    try {
      const prodResp = await fetch('https://novo-pet.vercel.app/api/analysis/status', {
        signal: AbortSignal.timeout(2500)
      });
      if (prodResp.ok) {
        const data = await prodResp.json();
        if (data.ready) {
          activeBackendUrl = 'https://novo-pet.vercel.app';
          return activeBackendUrl;
        }
      }
    } catch {
      // Ambos indisponíveis
    }

    activeBackendUrl = '';
    return activeBackendUrl;
  }

  /**
   * Verifica se o backend está disponível e com API key configurada
   */
  async function checkBackendReady() {
    try {
      const url = await resolveBackendUrl();
      const resp = await fetch(`${url}/api/analysis/status`, { signal: AbortSignal.timeout(4000) });
      if (!resp.ok) return false;
      const data = await resp.json();
      return data.ready === true;
    } catch {
      return false;
    }
  }

  /**
   * Redimensiona e comprime imagens pesadas de smartphone no navegador
   * Evita estouro de payload de 4.5MB da Vercel e acelera envio em 4G/5G
   */
  async function comprimirImagemSeNecessario(file) {
    if (!file || !(file instanceof File)) return file;
    // Se o arquivo já for leve (abaixo de 1.2MB), envia direto
    if (file.size <= 1.2 * 1024 * 1024 && (file.type === "image/jpeg" || file.type === "image/webp")) {
      return file;
    }

    return new Promise((resolve) => {
      const fallbackTimer = setTimeout(() => resolve(file), 4000);
      const done = (result) => {
        clearTimeout(fallbackTimer);
        resolve(result);
      };

      const img = new Image();
      const reader = new FileReader();

      reader.onload = (e) => {
        img.onload = () => {
          try {
            const canvas = document.createElement("canvas");
            let width = img.width;
            let height = img.height;
            const maxDim = 1600; // Resolução ideal para OCR do Gemini

            if (width > maxDim || height > maxDim) {
              if (width > height) {
                height = Math.round((height * maxDim) / width);
                width = maxDim;
              } else {
                width = Math.round((width * maxDim) / height);
                height = maxDim;
              }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, width, height);

            canvas.toBlob((blob) => {
              if (!blob) {
                done(file);
                return;
              }
              const cleanName = (file.name || "rotulo").replace(/\.[^/.]+$/, "") + ".jpg";
              try {
                const compressedFile = new File([blob], cleanName, {
                  type: "image/jpeg",
                  lastModified: Date.now()
                });
                console.log(`[CLIENT] Foto otimizada: ${(file.size / 1024 / 1024).toFixed(2)}MB → ${(compressedFile.size / 1024).toFixed(0)}KB`);
                done(compressedFile);
              } catch {
                blob.name = cleanName;
                done(blob);
              }
            }, "image/jpeg", 0.85);
          } catch (canvasErr) {
            console.warn('[CLIENT] Falha no canvas de compressão:', canvasErr);
            done(file);
          }
        };
        img.onerror = () => done(file);
        img.src = e.target.result;
      };
      reader.onerror = () => done(file);
      reader.readAsDataURL(file);
    });
  }

  /**
   * Envia imagem real para o backend e retorna a análise da IA Gemini
   */
  async function analisarViaBackend(file, species, size, age, observation) {
    const fileToSend = await comprimirImagemSeNecessario(file);
    const backendUrl = await resolveBackendUrl();

    const formData = new FormData();
    formData.append('image', fileToSend);
    formData.append('species', species);
    formData.append('size', size || '');
    formData.append('age', age);
    formData.append('observation', observation);

    const resp = await fetch(`${backendUrl}/api/analysis/label`, {
      method: 'POST',
      body: formData,
    });

    if (!resp.ok) {
      const errData = await resp.json().catch(() => ({ error: 'Erro de conexão com o servidor.' }));
      throw new Error(errData.error || `Erro HTTP ${resp.status}`);
    }

    return await resp.json();
  }

  /**
   * Envia as duas imagens para o backend e retorna o comparativo da IA Gemini (Tira-Teima)
   */
  async function compararViaBackend(file1, file2, species, size, age) {
    const file1ToSend = await comprimirImagemSeNecessario(file1);
    const file2ToSend = await comprimirImagemSeNecessario(file2);
    const backendUrl = await resolveBackendUrl();

    const formData = new FormData();
    formData.append('imageCurrent', file1ToSend);
    formData.append('imageNew', file2ToSend);
    formData.append('species', species);
    formData.append('size', size || '');
    formData.append('age', age);
    formData.append('observation', 'normal');

    const resp = await fetch(`${backendUrl}/api/analysis/compare`, {
      method: 'POST',
      body: formData,
    });

    if (!resp.ok) {
      const errData = await resp.json().catch(() => ({ error: 'Erro de conexão com o servidor.' }));
      throw new Error(errData.error || `Erro HTTP ${resp.status}`);
    }

    return await resp.json();
  }

  // Função utilitária global: limpar todos os asteriscos e formatação markdown do texto
  function limpar(text) {
    if (!text) return '';
    return text
      .replace(/\*\*\*/g, '')       // ***bold italic***
      .replace(/\*\*/g, '')         // **bold**
      .replace(/\*/g, '')           // *italic*
      .replace(/_{1,3}/g, '')       // __underline__
      .replace(/^#+\s*/gm, '')      // ## headers
      .replace(/^---+$/gm, '')      // --- separators
      .replace(/^===+$/gm, '')      // === separators
      .replace(/^\s*[-–—]\s*$/gm, '') // linhas só com traço
      .trim();
  }

  /**
   * Converte a resposta markdown do Raio-X da IA Gemini para o formato de resultado do frontend
   */
  function parseGeminiResponse(analysisText, species, size, age, observation) {

    // Extrair seções do markdown
    const sections = {};
    const sectionRegex = /##\s+(.+)\n([\s\S]*?)(?=\n##\s|$)/g;
    let match;
    while ((match = sectionRegex.exec(analysisText)) !== null) {
      sections[match[1].trim().toLowerCase()] = match[2].trim();
    }

    // ── 1. NOTA GERAL (0-10) ──
    const notaSection = sections['nota geral da ração'] || sections['nota geral do alimento'] || sections['nota geral'] || '';
    const notaMatch = notaSection.match(/NOTA:\s*(\d+[\.,]?\d*)\s*\/\s*10/i)
      || notaSection.match(/(\d+[\.,]?\d*)\s*\/\s*10/i)
      || analysisText.match(/NOTA:\s*(\d+[\.,]?\d*)\s*\/\s*10/i)
      || analysisText.match(/(\d+[\.,]?\d*)\s*\/\s*10/i);
    let nota = notaMatch ? parseFloat(notaMatch[1].replace(',', '.')) : null;
    let notaResumo = limpar(notaSection.replace(/NOTA:\s*\d+[\.,]?\d*\s*\/\s*10/i, '').replace(/^\s*[-–—]\s*/gm, '').trim().split('\n')[0] || '');

    // ── 2. CLASSIFICAÇÃO COMERCIAL ──
    const classSection = sections['classificação comercial'] || sections['classificação'] || '';
    let classificacao = 'standard';
    const classLower = (classSection + ' ' + analysisText.slice(0, 500)).toLowerCase();
    if (classLower.includes('super premium') || classLower.includes('superpremium')) {
      classificacao = 'super-premium';
    } else if (classLower.includes('premium')) {
      classificacao = 'premium';
    } else if (classLower.includes('econômica') || classLower.includes('economica')) {
      classificacao = 'economica';
    }
    const classificacaoTexto = limpar(classSection.slice(0, 500)) || 'Classificação técnica baseada no perfil nutricional e ingredientes.';

    // Se nota não veio no padrão exato, estima com base na classificação
    if (nota === null || isNaN(nota)) {
      nota = classificacao === 'super-premium' ? 8.5 : (classificacao === 'premium' ? 7.0 : 6.0);
    }
    if (!notaResumo) {
      notaResumo = 'Avaliação nutricional baseada na composição e parâmetros oficiais do alimento.';
    }

    // ── 3. SEMÁFORO ──
    const semaforoSection = sections['semáforo de qualidade'] || sections['semáforo'] || sections['semaforo'] || '';
    let semaforoCor = 'amarelo';
    const semaforoLower = (semaforoSection + ' ' + analysisText.slice(0, 600)).toLowerCase();
    if (semaforoLower.includes('🟢') || semaforoLower.includes('verde')) {
      semaforoCor = 'verde';
    } else if (semaforoLower.includes('🔴') || semaforoLower.includes('vermelho')) {
      semaforoCor = 'vermelho';
    }
    let semaforoDesc = limpar(semaforoSection
      .replace(/🟢|🟡|🔴/g, '')
      .replace(/VERDE|AMARELO|VERMELHO/gi, '')
      .replace(/^\s*[\(\)]*\s*/gm, '')
      .trim()
      .slice(0, 400));

    if (!semaforoDesc) {
      semaforoDesc = semaforoCor === 'verde'
        ? 'Os teores de garantia e os ingredientes principais atendem aos parâmetros esperados para a espécie.'
        : 'A fórmula possui ingredientes que exigem atenção quanto ao valor biológico ou presença de aditivos.';
    }

    // ── 4. RAIO-X DOS INGREDIENTES ──
    const raioxSection = sections['raio-x dos ingredientes'] || sections['raio-x'] || sections['raio x dos ingredientes'] || '';
    const ingredientLines = raioxSection.split('\n').filter(l => l.trim().startsWith('-') || l.trim().startsWith('*') || l.trim().startsWith('•'));
    const ingredientesAnalisados = ingredientLines.map(line => {
      const clean = line.replace(/^[\s\-*•]+/, '').trim();
      let status = 'neutro';
      if (clean.includes('✅') || /\bPOSITIVO\b/i.test(clean)) status = 'positivo';
      else if (clean.includes('🚫') || /\bEVIT[ÁA]VEL\b/i.test(clean)) status = 'negativo';
      else if (clean.includes('⚠️') || /\bATEN[ÇC][ÃA]O\b/i.test(clean)) status = 'atencao';
      const text = clean.replace(/[✅⚠️🚫]/g, '').replace(/\b(POSITIVO|ATENÇÃO|ATENÇÃO|EVITÁVEL)\b/gi, '').trim();
      const parts = text.split(/[:–—]\s*/);
      return {
        nome: limpar(parts[0] || text),
        status,
        explicacao: limpar(parts.slice(1).join(': ').trim() || '')
      };
    }).filter(i => i.nome.length > 1);

    // Fallback caso ingredientes não venham na seção específica
    if (ingredientesAnalisados.length === 0) {
      const anyBullets = analysisText.split('\n').filter(l => /^[-*•]\s+[^:\n]+:/.test(l.trim()));
      anyBullets.slice(0, 8).forEach(line => {
        const clean = line.replace(/^[\s\-*•]+/, '').trim();
        let status = 'neutro';
        if (clean.includes('✅') || /\bPOSITIVO\b/i.test(clean)) status = 'positivo';
        else if (clean.includes('🚫') || /\bEVIT[ÁA]VEL\b/i.test(clean)) status = 'negativo';
        else if (clean.includes('⚠️') || /\bATEN[ÇC][ÃA]O\b/i.test(clean)) status = 'atencao';
        const text = clean.replace(/[✅⚠️🚫]/g, '').replace(/\b(POSITIVO|ATENÇÃO|EVITÁVEL)\b/gi, '').trim();
        const parts = text.split(/[:–—]\s*/);
        if (parts[0] && parts[0].length > 1) {
          ingredientesAnalisados.push({
            nome: limpar(parts[0]),
            status,
            explicacao: limpar(parts.slice(1).join(': ').trim() || '')
          });
        }
      });
    }

    // ── 5. NÍVEIS DE GARANTIA ──
    const niveisSection = sections['níveis de garantia — decodificados'] || sections['níveis de garantia - decodificados'] || sections['níveis de garantia'] || '';
    // Extrair valores da tabela ou texto
    const proteinaMatch = niveisSection.match(/prote[ií]na[^|]*\|\s*(\d+[\.,]?\d*)\s*%/i)
      || analysisText.match(/prote[ií]na[^:]*(?:mín|min)[^:]*:\s*(\d+[\.,]?\d*)\s*%/i)
      || analysisText.match(/prote[ií]na\s*bruta[^:]*:\s*(\d+[\.,]?\d*)\s*%/i);
    const gorduraMatch = niveisSection.match(/(?:extrato\s*et[ée]reo|gordura)[^|]*\|\s*(\d+[\.,]?\d*)\s*%/i)
      || analysisText.match(/(?:extrato\s*et[ée]reo|gordura)[^:]*(?:mín|min)[^:]*:\s*(\d+[\.,]?\d*)\s*%/i);
    const cinzasMatch = niveisSection.match(/(?:matéria\s*mineral|cinzas)[^|]*\|\s*(\d+[\.,]?\d*)\s*%/i)
      || analysisText.match(/(?:matéria\s*mineral|cinzas)[^:]*(?:máx|max)[^:]*:\s*(\d+[\.,]?\d*)\s*%/i);
    const fibrosaMatch = niveisSection.match(/(?:matéria\s*fibrosa|fibra)[^|]*\|\s*(\d+[\.,]?\d*)\s*%/i)
      || analysisText.match(/(?:matéria\s*fibrosa|fibra)[^:]*:\s*(\d+[\.,]?\d*)\s*%/i);
    const umidadeMatch = niveisSection.match(/umidade[^|]*\|\s*(\d+[\.,]?\d*)\s*%/i)
      || analysisText.match(/umidade[^:]*:\s*(\d+[\.,]?\d*)\s*%/i);

    const proteina = proteinaMatch ? parseFloat(proteinaMatch[1].replace(',', '.')) : 0;
    const gordura = gorduraMatch ? parseFloat(gorduraMatch[1].replace(',', '.')) : 0;
    const cinzas = cinzasMatch ? parseFloat(cinzasMatch[1].replace(',', '.')) : 0;
    const fibrosa = fibrosaMatch ? parseFloat(fibrosaMatch[1].replace(',', '.')) : 0;
    const umidade = umidadeMatch ? parseFloat(umidadeMatch[1].replace(',', '.')) : 0;

    // ── 6. QUALIDADE DA PROTEÍNA ──
    const qualProtSection = limpar(sections['qualidade da proteína'] || sections['qualidade da proteina'] || sections['fonte proteica'] || '')
      || 'A fonte proteica foi decodificada com base nas matérias-primas e níveis de garantia da composição.';

    // ── 7. OBSERVAR NO PET ──
    const obsSection = limpar(sections['o que observar no seu pet (30 dias)'] || sections['o que observar no seu pet'] || '');
    let obsTipo = 'normal';
    if (observation === 'grave') obsTipo = 'urgente';
    else if (observation === 'leve') obsTipo = 'atencao';

    // ── 8. VEREDITO DE CUSTO-BENEFÍCIO ──
    const veredictSection = limpar(sections['veredito de custo-benefício'] || sections['veredito de custo-beneficio'] || sections['veredito'] || sections['veredito custo-benefício'] || '')
      || 'Produto analisado em relação à densidade de nutrientes e custo-benefício frente aos requisitos zootécnicos.';

    // ── 9. SUGESTÕES PRÁTICAS ──
    const sugestoesSection = sections['sugestões práticas'] || sections['o que você pode fazer'] || '';
    const sugestoes = [];
    if (sugestoesSection) {
      const bullets = sugestoesSection.split(/\n[-*•]\s+|\n\d+\.\s+/).filter(Boolean);
      bullets.slice(0, 4).forEach((text, i) => {
        const clean = limpar(text);
        const parts = clean.split(/[:–—.]\s+/);
        sugestoes.push({
          titulo: limpar(parts[0] || `Sugestão ${i + 1}`),
          texto: limpar(parts.slice(1).join('. ').trim() || clean)
        });
      });
    }

    // Aviso legal removido — UX limpa

    // Determinar o 1º ingrediente de forma limpa e confiável (sem pegar frases de veredito)
    let ingredientePrincipal = 'Farinha de carne / vísceras';
    if (ingredientesAnalisados.length > 0 && ingredientesAnalisados[0].nome) {
      ingredientePrincipal = limpar(ingredientesAnalisados[0].nome);
    } else {
      const matchIngr = qualProtSection.match(/(?:fonte\s+principal|ingrediente\s+principal|1º\s+ingrediente)[:–—]\s*([^\n.,]+)/i);
      if (matchIngr && matchIngr[1].trim().length < 60) {
        ingredientePrincipal = limpar(matchIngr[1].trim());
      }
    }

    const resultado = analyzer.analisar({
      species, size, age, observation,
      labelData: {
        proteina, gordura, cinzas,
        primeiroIngrediente: ingredientePrincipal,
        ingredientesTexto: ingredientesAnalisados.map(i => i.nome).join(', ') || ingredientePrincipal
      }
    });

    // ── SOBRESCREVER com dados ricos da IA ──
    resultado.notaGeral = nota;
    resultado.notaResumo = notaResumo;
    resultado.classificacao = classificacao;
    resultado.classificacaoTexto = classificacaoTexto;
    resultado.semaforo.cor = semaforoCor;
    resultado.semaforo.titulo = { verde: 'Qualidade Adequada', amarelo: 'Pontos de Atenção', vermelho: 'Sinais Preocupantes' }[semaforoCor];
    resultado.semaforo.descricao = semaforoDesc;
    resultado.ingredientesAnalisados = ingredientesAnalisados;
    resultado.niveisGarantia = { proteina, gordura, cinzas, fibrosa, umidade };
    resultado.qualidadeProteina = qualProtSection;
    resultado.observacaoPet = obsSection;
    resultado.oQueObservarNoSeuPet.mensagem = obsSection || resultado.oQueObservarNoSeuPet.mensagem;
    resultado.oQueObservarNoSeuPet.tipo = obsTipo;
    resultado.veredict = veredictSection;
    if (sugestoes.length > 0) resultado.oQueVocePodeFazer = sugestoes;

    // Sobrescrever primeiro ingrediente e aditivos com dados refinados da IA
    if (resultado.oQueORotuloDiz) {
      resultado.oQueORotuloDiz.primeiroIngrediente.valor = ingredientePrincipal;
      resultado.oQueORotuloDiz.primeiroIngrediente.explicacao = `Fonte de proteína identificada no laudo do sistema: ${ingredientePrincipal}.`;

      // Injetar explicações clínicas personalizadas da IA nos níveis de garantia
      const niveisLines = niveisSection.split('\n').map(l => l.trim()).filter(Boolean);
      const lineProt = niveisLines.find(l => /^[-*•]?\s*prote[ií]na/i.test(l));
      const lineGord = niveisLines.find(l => /^[-*•]?\s*(?:extrato\s*et[ée]reo|gordura)/i.test(l));
      const lineCinz = niveisLines.find(l => /^[-*•]?\s*(?:mat[ée]ria\s*mineral|cinzas)/i.test(l));
      const lineEnn = niveisLines.find(l => /(?:extrato\s*n[aã]o\s*nitrogenado|enn|carboidratos?)/i.test(l));
      const lineCap = niveisLines.find(l => /(?:c[áa]lcio\s*:\s*f[óo]sforo|ca\s*:\s*p)/i.test(l));

      if (lineProt) {
        const explProt = lineProt.replace(/^[-*•]\s*/, '').replace(/^[^—–:]+[—–:]\s*/, '').trim();
        if (explProt.length > 8) resultado.oQueORotuloDiz.proteina.explicacao = limpar(explProt);
      }
      if (lineGord) {
        const explGord = lineGord.replace(/^[-*•]\s*/, '').replace(/^[^—–:]+[—–:]\s*/, '').trim();
        if (explGord.length > 8) resultado.oQueORotuloDiz.gordura.explicacao = limpar(explGord);
      }
      if (lineCinz) {
        const explCinz = lineCinz.replace(/^[-*•]\s*/, '').replace(/^[^—–:]+[—–:]\s*/, '').trim();
        if (explCinz.length > 8) resultado.oQueORotuloDiz.cinzas.explicacao = limpar(explCinz);
      }

      const analiseLower = analysisText.toLowerCase();
      const semCorantes = analiseLower.includes('ausência de corantes') ||
        analiseLower.includes('sem corantes') ||
        analiseLower.includes('livre de corantes');

      let aditivosTexto = '';
      if (lineEnn) {
        aditivosTexto += `${limpar(lineEnn.replace(/^[-*•]\s*/, ''))}. `;
      }
      if (lineCap) {
        aditivosTexto += `${limpar(lineCap.replace(/^[-*•]\s*/, ''))}. `;
      }
      if (semCorantes) {
        resultado.oQueORotuloDiz.aditivos.contemCorantes = false;
        aditivosTexto += 'Ausência de corantes sintéticos confirmada pelo laudo pericial do sistema.';
      } else {
        aditivosTexto += 'Presença de aditivos e conservantes detalhada no Raio-X dos ingredientes.';
      }
      if (aditivosTexto.trim()) {
        resultado.oQueORotuloDiz.aditivos.explicacao = aditivosTexto.trim();
      }
    }

    // Preservar a análise completa em markdown para uso futuro
    resultado._rawAnalysis = analysisText;

    return resultado;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    // Coleta dados biológicos do pet
    const species = document.querySelector('input[name="species"]:checked')?.value || "cao";
    const size = document.querySelector('input[name="size"]:checked')?.value || "medio";
    const age = document.querySelector('input[name="age"]:checked')?.value || "adulto";
    const observation = document.querySelector('input[name="observation"]:checked')?.value || "normais";

    // ── FLUXO A: MODO COMPARADOR (TIRA-TEIMA DE 2 RAÇÕES) ──
    if (currentMode === 'compare') {
      if (!fileAtual || !fileNova) {
        alert("Atenção: Para o Tira-Teima, envie a foto da Ração Atual E da Nova Ração.");
        stepCompareUpload.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      processingModal.style.display = "flex";
      const procTitle = document.getElementById("processingTitle");
      const procSub = document.getElementById("processingSub");
      if (procTitle) procTitle.textContent = "Comparando as duas embalagens...";
      if (procSub) procSub.textContent = "O sistema está cruzando a composição e os ingredientes das duas embalagens.";

      const steps = [
        document.getElementById("pstep1"),
        document.getElementById("pstep2"),
        document.getElementById("pstep3"),
        document.getElementById("pstep4")
      ];
      steps.forEach(s => {
        if (!s) return;
        s.classList.remove("active");
        s.innerHTML = `<span>○</span> ${s.textContent.replace(/^[✓○]\s*/, '')}`;
      });

      if (steps[0]) {
        steps[0].classList.add("active");
        steps[0].innerHTML = `<span>✓</span> Enviando fotos das duas rações...`;
      }

      setTimeout(() => {
        if (steps[1]) {
          steps[1].classList.add("active");
          steps[1].innerHTML = `<span>✓</span> Comparando fontes de carne e proteína...`;
        }
      }, 600);

      try {
        const response = await compararViaBackend(fileAtual, fileNova, species, size, age);

        if (steps[2]) {
          steps[2].classList.add("active");
          steps[2].innerHTML = `<span>✓</span> Verificando aditivos e rendimento no prato...`;
        }
        await new Promise(r => setTimeout(r, 400));

        if (steps[3]) {
          steps[3].classList.add("active");
          steps[3].innerHTML = `<span>✓</span> Gerando veredito da troca...`;
        }
        await new Promise(r => setTimeout(r, 300));

        processingModal.style.display = "none";
        renderizarComparativo(response.comparison);

      } catch (err) {
        processingModal.style.display = "none";
        console.error('[COMPARE ERROR]', err);
        alert(`Erro ao comparar rações: ${err.message}\n\nVerifique se as fotos estão nítidas. Caso precise de ajuda, contate nosso suporte no WhatsApp: +55 (19) 99586-4926.`);
      }
      return;
    }

    // ── FLUXO B: MODO INDIVIDUAL (1 RAÇÃO) ──
    if (!currentFile) {
      alert("Atenção: O upload da foto do rótulo é obrigatório.\n\nPor favor, tire uma foto do verso da embalagem com a câmera ou escolha da galeria.");
      dropzone.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    // Mapear valores do frontend para o formato esperado pelo backend
    const obsMap = { normais: 'normal', leve: 'leve', grave: 'grave' };
    const backendObs = obsMap[observation] || 'normal';

    const labelData = {
      proteina: parseFloat(inputProteina.value) || 0,
      gordura: parseFloat(inputGordura.value) || 0,
      cinzas: parseFloat(inputCinzas.value) || 0,
      primeiroIngrediente: inputPrimeiroIngrediente.value || ""
    };

    // Caso o preset traga o texto dos ingredientes
    if (activePresetKey && EXEMPLOS_ROTULOS[activePresetKey]) {
      labelData.ingredientesTexto = EXEMPLOS_ROTULOS[activePresetKey].rotulo.ingredientesTexto;
    } else {
      labelData.ingredientesTexto = labelData.primeiroIngrediente;
    }

    // Se nenhum valor foi preenchido, define valores padrão para não falhar
    if (!labelData.proteina) labelData.proteina = species === "gato" ? 30 : 22;
    if (!labelData.gordura) labelData.gordura = species === "gato" ? 15 : 12;
    if (!labelData.cinzas) labelData.cinzas = 8.0;

    // Determinar se deve usar backend (imagem real) ou análise local (preset)
    const isRealImage = currentFile instanceof File;
    let useBackend = false;

    if (isRealImage) {
      useBackend = await checkBackendReady();
    }

    if (useBackend) {
      // ── MODO BACKEND: IA Gemini analisa a imagem real ──
      processingModal.style.display = "flex";
      const steps = [
        document.getElementById("pstep1"),
        document.getElementById("pstep2"),
        document.getElementById("pstep3"),
        document.getElementById("pstep4")
      ];

      // Ativar steps progressivamente durante a chamada real à API
      steps.forEach(s => {
        s.classList.remove("active");
        s.innerHTML = `<span>○</span> ${s.textContent.replace(/^[✓○]\s*/, '')}`;
      });

      // Step 1: Enviando imagem
      steps[0].classList.add("active");
      steps[0].innerHTML = `<span>✓</span> ${steps[0].textContent.replace(/^[✓○]\s*/, '')}`;

      try {
        // Step 2: Processando com IA
        setTimeout(() => {
          steps[1].classList.add("active");
          steps[1].innerHTML = `<span>✓</span> ${steps[1].textContent.replace(/^[✓○]\s*/, '')}`;
        }, 500);

        const response = await analisarViaBackend(currentFile, species, size, age, backendObs);

        // Step 3: Montando análise
        steps[2].classList.add("active");
        steps[2].innerHTML = `<span>✓</span> ${steps[2].textContent.replace(/^[✓○]\s*/, '')}`;

        await new Promise(r => setTimeout(r, 300));

        // Step 4: Preparando veredito
        steps[3].classList.add("active");
        steps[3].innerHTML = `<span>✓</span> ${steps[3].textContent.replace(/^[✓○]\s*/, '')}`;

        await new Promise(r => setTimeout(r, 300));

        processingModal.style.display = "none";

        // Converter resposta da IA para formato do resultado
        const resultado = parseGeminiResponse(response.analysis, species, size, age, observation);
        renderizarResultado(resultado);

      } catch (err) {
        processingModal.style.display = "none";
        console.error('[BACKEND ERROR]', err);
        alert(`Erro na análise do sistema: ${err.message}\n\nUsando análise local como alternativa. Suporte WhatsApp: +55 (19) 99586-4926.`);

        // Fallback: usar análise local
        iniciarProcessamento(() => {
          const resultado = analyzer.analisar({ species, size, age, observation, labelData });
          renderizarResultado(resultado);
        });
      }
    } else {
      // ── MODO LOCAL: Análise baseada em regras (presets e fallback) ──
      iniciarProcessamento(() => {
        const resultado = analyzer.analisar({
          species,
          size,
          age,
          observation,
          labelData
        });

        renderizarResultado(resultado);
      });
    }
  });

  function iniciarProcessamento(callback) {
    processingModal.style.display = "flex";

    const steps = [
      document.getElementById("pstep1"),
      document.getElementById("pstep2"),
      document.getElementById("pstep3"),
      document.getElementById("pstep4")
    ];

    steps.forEach((s, i) => {
      s.classList.remove("active");
      s.innerHTML = `<span>○</span> ${s.textContent.replace(/^[✓○]\s*/, '')}`;
    });

    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep < steps.length) {
        steps[currentStep].classList.add("active");
        steps[currentStep].innerHTML = `<span>✓</span> ${steps[currentStep].textContent.replace(/^[✓○]\s*/, '')}`;
        currentStep++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          processingModal.style.display = "none";
          callback();
        }, 350);
      }
    }, 300);
  }

  // ==========================================
  // 6B. FUNÇÃO UTILITÁRIA DE FORMATAÇÃO LIMPA & BLINDAGEM XSS
  // ==========================================
  function escapeHTML(str) {
    if (!str || typeof str !== 'string') return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function formatarTextoVisual(rawText) {
    if (!rawText) return '';
    // 0. Escapa caracteres perigosos antes de qualquer formatação (Anti-XSS)
    let text = escapeHTML(rawText);

    // 1. Elimina todos os asteriscos e formata apenas tags seguras
    text = text
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong>$1</strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '$1')
      .replace(/\*/g, '')
      .replace(/_{1,3}/g, '')
      .replace(/^#+\s*/gm, '')
      .replace(/^[-=_]{3,}\s*$/gm, '')
      .trim();

    // 2. Transforma cada linha em texto fluido, editorial e organizado
    const lines = text.split('\n');
    const htmlParts = [];

    for (let i = 0; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      if (!trimmed) continue;

      const isBullet = /^[•\-–—*]\s*/.test(trimmed);
      const cleanLine = trimmed.replace(/^[•\-–—*]\s*/, '').trim();

      // Caso 1: Negrito com título: <strong>Título</strong>: Descrição
      const strongMatch = cleanLine.match(/^<strong>([^<]+)<\/strong>[:–—]?\s*(.*)$/i);
      if (strongMatch && strongMatch[2].trim()) {
        const title = strongMatch[1].replace(/[:–—\s]+$/, '').trim();
        const desc = strongMatch[2].trim();
        htmlParts.push(`
          <div class="ai-report-point">
            <span class="ai-point-marker"></span>
            <div class="ai-point-content">
              <strong class="ai-point-title">${title}:</strong>
              <span class="ai-point-text">${desc}</span>
            </div>
          </div>
        `);
        continue;
      }

      // Caso 2: Linha de tópico com hífen/marcador e dois-pontos: "- Título: Descrição"
      const colonIndex = cleanLine.indexOf(':');
      if (isBullet && colonIndex > 2 && colonIndex <= 50) {
        const title = cleanLine.substring(0, colonIndex).trim();
        const desc = cleanLine.substring(colonIndex + 1).trim();
        if (!/[.!?]/.test(title) && desc.length > 0) {
          htmlParts.push(`
            <div class="ai-report-point">
              <span class="ai-point-marker"></span>
              <div class="ai-point-content">
                <strong class="ai-point-title">${title}:</strong>
                <span class="ai-point-text">${desc}</span>
              </div>
            </div>
          `);
          continue;
        }
      }

      // Caso 3: Marcador comum de lista sem dois-pontos
      if (isBullet) {
        htmlParts.push(`
          <div class="ai-report-point">
            <span class="ai-point-marker"></span>
            <div class="ai-point-content">
              <span class="ai-point-text">${cleanLine}</span>
            </div>
          </div>
        `);
        continue;
      }

      // Caso 4: Parágrafo regular limpo e respirado
      htmlParts.push(`<p class="ai-report-paragraph">${cleanLine}</p>`);
    }

    return htmlParts.join('');
  }

  // ==========================================
  // 7. RENDERIZAÇÃO DO VEREDITO (v2 — Raio-X)
  // ==========================================
  function renderizarResultado(res) {
    // Aplica o estado do Paywall (bloqueado/desbloqueado)
    aplicarEstadoAssinatura();

    // 1. Nota Geral (se disponível da IA)
    const notaCard = document.getElementById("notaGeralCard");
    if (notaCard && res.notaGeral !== null && res.notaGeral !== undefined) {
      notaCard.style.display = "block";
      const notaValor = document.getElementById("notaGeralValor");
      const notaLabel = document.getElementById("notaGeralLabel");
      const notaResumo = document.getElementById("notaGeralResumo");
      const notaBar = document.getElementById("notaGeralBar");

      if (notaValor) notaValor.textContent = res.notaGeral.toFixed(1);
      if (notaLabel) {
        let label = 'Analisando...';
        if (res.notaGeral >= 8) label = 'Excelente';
        else if (res.notaGeral >= 6) label = 'Boa';
        else if (res.notaGeral >= 4) label = 'Regular';
        else if (res.notaGeral >= 2) label = 'Fraca';
        else label = 'Preocupante';
        notaLabel.textContent = label;
      }
      if (notaResumo) notaResumo.textContent = res.notaResumo || '';
      if (notaBar) {
        notaBar.style.width = `${(res.notaGeral / 10) * 100}%`;
        if (res.notaGeral >= 7) notaBar.className = 'nota-bar-fill verde';
        else if (res.notaGeral >= 4) notaBar.className = 'nota-bar-fill amarelo';
        else notaBar.className = 'nota-bar-fill vermelho';
      }

      // Classificação Comercial
      const classTag = document.getElementById("classificacaoTag");
      const classTexto = document.getElementById("classificacaoTexto");
      if (classTag) {
        const classNames = {
          'economica': 'Econômica',
          'standard': 'Standard',
          'premium': 'Premium',
          'super-premium': 'Super Premium'
        };
        classTag.textContent = classNames[res.classificacao] || 'Standard';
        classTag.className = `classificacao-tag ${res.classificacao}`;
      }
      if (classTexto) classTexto.textContent = res.classificacaoTexto || '';
    } else if (notaCard) {
      notaCard.style.display = "none";
    }

    // 2. Semáforo
    const semaphoreCard = document.getElementById("semaphoreCard");
    const semaphoreBadge = document.getElementById("semaphoreBadge");
    const semaphoreTitle = document.getElementById("semaphoreTitle");
    const semaphoreDesc = document.getElementById("semaphoreDesc");

    semaphoreCard.className = `semaphore-card ${res.semaforo.cor}`;
    semaphoreBadge.textContent = `Semáforo ${res.semaforo.cor.toUpperCase()}`;
    semaphoreTitle.textContent = res.semaforo.titulo;
    semaphoreDesc.textContent = res.semaforo.descricao;

    // 3. Raio-X dos Ingredientes (se disponível)
    const raioxContainer = document.getElementById("raioxIngredientesContainer");
    if (raioxContainer && res.ingredientesAnalisados && res.ingredientesAnalisados.length > 0) {
      raioxContainer.style.display = "block";
      const raioxList = document.getElementById("raioxIngredientesList");
      if (raioxList) {
        raioxList.innerHTML = "";
        raioxList.classList.remove("show-all");
        const totalIng = res.ingredientesAnalisados.length;
        res.ingredientesAnalisados.forEach((ing, index) => {
          const item = document.createElement("div");
          const isHiddenMobile = index >= 4 ? "raiox-hidden-mobile" : "";
          item.className = `raiox-ingrediente-item ${ing.status} ${isHiddenMobile}`.trim();
          const iconSvgMap = {
            positivo: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>',
            atencao: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>',
            negativo: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>',
            neutro: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>'
          };
          item.innerHTML = `
            <span class="raiox-icon">${iconSvgMap[ing.status] || iconSvgMap.neutro}</span>
            <div class="raiox-info">
              <div class="raiox-info-top">
                <strong>${escapeHTML(ing.nome)}</strong>
                <span class="raiox-status-badge status-${ing.status}">${ing.status === 'positivo' ? 'Positivo' : (ing.status === 'atencao' ? 'Atenção' : (ing.status === 'negativo' ? 'Evitável' : 'Neutro'))}</span>
              </div>
              ${ing.explicacao ? `<span>${escapeHTML(ing.explicacao)}</span>` : ''}
            </div>
          `;
          raioxList.appendChild(item);
        });

        // Botão para expandir/recolher no celular caso tenha mais de 4 ingredientes
        const existingToggle = raioxContainer.querySelector(".btn-toggle-raiox");
        if (existingToggle) existingToggle.remove();

        if (totalIng > 4) {
          const btnToggle = document.createElement("button");
          btnToggle.type = "button";
          btnToggle.className = "btn-toggle-raiox";
          btnToggle.innerHTML = `
            <span>Ver todos os ${totalIng} ingredientes (+${totalIng - 4})</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
          `;
          btnToggle.addEventListener("click", () => {
            const isExpanded = raioxList.classList.toggle("show-all");
            if (isExpanded) {
              btnToggle.innerHTML = `
                <span>Recolher lista de ingredientes</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="18 15 12 9 6 15"></polyline></svg>
              `;
            } else {
              btnToggle.innerHTML = `
                <span>Ver todos os ${totalIng} ingredientes (+${totalIng - 4})</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"></polyline></svg>
              `;
            }
          });
          raioxList.after(btnToggle);
        }
      }
    } else if (raioxContainer) {
      raioxContainer.style.display = "none";
    }

    // 4. "O que o rótulo diz" (Níveis de Garantia)
    document.getElementById("valProteina").textContent = res.oQueORotuloDiz.proteina.valor;
    const tagProteina = document.getElementById("tagProteina");
    tagProteina.className = `nutrient-status-tag ${res.oQueORotuloDiz.proteina.status}`;
    tagProteina.textContent = res.oQueORotuloDiz.proteina.status === "ideal" ? "Adequado" : (res.oQueORotuloDiz.proteina.status === "atencao" ? "Atenção" : "Baixo");
    document.getElementById("descProteina").textContent = res.oQueORotuloDiz.proteina.explicacao;

    document.getElementById("valGordura").textContent = res.oQueORotuloDiz.gordura.valor;
    const tagGordura = document.getElementById("tagGordura");
    tagGordura.className = `nutrient-status-tag ${res.oQueORotuloDiz.gordura.status}`;
    tagGordura.textContent = res.oQueORotuloDiz.gordura.status === "ideal" ? "Equilibrado" : "Atenção";
    document.getElementById("descGordura").textContent = res.oQueORotuloDiz.gordura.explicacao;

    document.getElementById("valCinzas").textContent = res.oQueORotuloDiz.cinzas.valor;
    const tagCinzas = document.getElementById("tagCinzas");
    tagCinzas.className = `nutrient-status-tag ${res.oQueORotuloDiz.cinzas.status}`;
    tagCinzas.textContent = res.oQueORotuloDiz.cinzas.status === "ideal" ? "Controlado" : (res.oQueORotuloDiz.cinzas.status === "alerta" ? "Alerta Alto (>10%)" : "Intermediário");
    document.getElementById("descCinzas").textContent = res.oQueORotuloDiz.cinzas.explicacao;

    document.getElementById("valPrimeiroIngrediente").textContent = res.oQueORotuloDiz.primeiroIngrediente.valor;
    const tagIngrediente = document.getElementById("tagPrimeiroIngrediente");
    tagIngrediente.className = `nutrient-status-tag ${res.oQueORotuloDiz.primeiroIngrediente.status}`;
    tagIngrediente.textContent = res.oQueORotuloDiz.primeiroIngrediente.status === "qualidade_inferior" ? "Qualidade Inferior" : (res.oQueORotuloDiz.primeiroIngrediente.status === "qualidade_nobre" ? "Fonte Nobre" : "Padrão");
    const isSubActive = getAssinaturaState().active;
    if (isSubActive) {
      document.getElementById("descPrimeiroIngrediente").textContent = res.oQueORotuloDiz.primeiroIngrediente.explicacao;
      document.getElementById("descAditivos").textContent = res.oQueORotuloDiz.aditivos.explicacao;
    } else {
      document.getElementById("descPrimeiroIngrediente").innerHTML = '🔒 <em>Identificação de subprodutos e digestibilidade bloqueada no laudo completo</em>';
      document.getElementById("descAditivos").innerHTML = '🔒 <em>Classificação de conservantes químicos e riscos bloqueada no laudo completo</em>';
    }

    // 5. Qualidade da Proteína (se disponível)
    const qualProtCard = document.getElementById("qualidadeProteinaCard");
    if (qualProtCard && res.qualidadeProteina) {
      qualProtCard.style.display = "block";
      const qualProtText = document.getElementById("qualidadeProteinaText");
      if (qualProtText) {
        qualProtText.innerHTML = formatarTextoVisual(res.qualidadeProteina);
      }
    } else if (qualProtCard) {
      qualProtCard.style.display = "none";
    }

    // 6. "O que observar no seu pet"
    const alertBox = document.getElementById("petObservationAlertBox");
    alertBox.className = `pet-observation-alert-box ${res.oQueObservarNoSeuPet.tipo}`;
    document.getElementById("obsAlertTitle").textContent = res.oQueObservarNoSeuPet.titulo;
    document.getElementById("obsAlertText").innerHTML = formatarTextoVisual(res.oQueObservarNoSeuPet.mensagem);

    const obsIconMap = {
      normal: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
      atencao: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
      urgente: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`
    };
    document.getElementById("obsAlertIcon").innerHTML = obsIconMap[res.oQueObservarNoSeuPet.tipo] || obsIconMap.normal;

    // 7. Veredito de Custo-Benefício (se disponível)
    const veredictCard = document.getElementById("veredictCustoBeneficioCard");
    if (veredictCard && res.veredict) {
      veredictCard.style.display = "block";
      const veredictText = document.getElementById("veredictCustoBeneficioText");
      if (veredictText) {
        veredictText.innerHTML = formatarTextoVisual(res.veredict);
      }
    } else if (veredictCard) {
      veredictCard.style.display = "none";
    }

    // 8. "O que você pode fazer" (Sugestões Práticas)
    const actionContainer = document.getElementById("actionCardsContainer");
    actionContainer.innerHTML = "";
    res.oQueVocePodeFazer.forEach(sugestao => {
      const card = document.createElement("div");
      card.className = "action-card-item";
      card.innerHTML = `
        <h4>${escapeHTML(sugestao.titulo)}</h4>
        <p>${escapeHTML(sugestao.texto)}</p>
      `;
      actionContainer.appendChild(card);
    });

    // 9. Declaração de Honestidade & Aviso Legal (se elemento existir)
    const honestyEl = document.getElementById("honestyText");
    if (honestyEl && res.declaracaoHonestidade) {
      honestyEl.textContent = res.declaracaoHonestidade;
    }

    // Ativa a primeira aba no celular (Veredito)
    ativarAbaMobile('resultMobileNav', 'tab-veredito', resultSection);

    // Exibir seção e scroll suave
    if (resultCompareSection) resultCompareSection.style.display = "none";
    resultSection.style.display = "block";
    resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ==========================================
  // 7B. RENDERIZAÇÃO DO TIRA-TEIMA (COMPARATIVO)
  // ==========================================
  function renderizarComparativo(text) {
    if (!text) return;

    // Aplica o estado do Paywall no comparativo (bloqueado/desbloqueado)
    aplicarEstadoAssinatura();

    // Extrair seções do markdown retornado pela IA
    const sections = {};
    const sectionRegex = /##\s+(.+)\n([\s\S]*?)(?=\n##\s|$)/g;
    let match;
    while ((match = sectionRegex.exec(text)) !== null) {
      sections[match[1].trim().toLowerCase()] = match[2].trim();
    }

    // 1. Veredito da Troca
    const vereditoSection = sections['veredito da troca'] || '';
    const vereditoCard = document.getElementById("vereditoTrocaCard");
    const vereditoBadge = document.getElementById("vereditoTrocaBadge");
    const vereditoTexto = document.getElementById("vereditoTrocaTexto");

    let badgeText = "TROCA RECOMENDADA";
    let cardClass = "";

    const vLower = vereditoSection.toLowerCase();
    if (vLower.includes('não compensa') || vLower.includes('mantenha a atual') || vLower.includes('nao compensa')) {
      badgeText = "NÃO COMPENSA TROCAR";
      cardClass = "rejeitado";
    } else if (vLower.includes('equivalente')) {
      badgeText = "RAÇÕES EQUIVALENTES";
      cardClass = "alerta";
    }

    if (vereditoBadge) vereditoBadge.textContent = badgeText;
    const isSubActiveComp = getAssinaturaState().active;
    if (vereditoCard) {
      vereditoCard.className = `veredito-troca-card mobile-tab-item mobile-group-active ${cardClass} ${isSubActiveComp ? '' : 'is-locked'}`.trim();
    }
    const compareRowEl = document.querySelector(".compare-cards-row");
    if (compareRowEl) {
      compareRowEl.classList.toggle('is-locked', !isSubActiveComp);
    }
    if (vereditoTexto) {
      const cleanVeredito = vereditoSection
        .replace(/^(TROCA RECOMENDADA|NÃO COMPENSA TROCAR|EQUIVALENTES|VALE A PENA TROCAR|MANTENHA A ATUAL)[^\n]*\n?/i, '')
        .trim();
      vereditoTexto.textContent = limpar(cleanVeredito);
    }

    // 2. Ração Atual
    const atualSection = sections['ração atual'] || '';
    const nomeAtualMatch = atualSection.match(/(?:nome|marca)[^:]*:\s*(.+)/i);
    const notaAtualMatch = atualSection.match(/nota[^:]*:\s*(\d+[\.,]?\d*)/i);
    const catAtualMatch = atualSection.match(/categoria[^:]*:\s*(.+)/i);
    const forteAtualMatch = atualSection.match(/ponto\s+forte[^:]*:\s*(.+)/i);
    const fracoAtualMatch = atualSection.match(/ponto\s+(?:fraco|de\s+aten[çc][ãa]o|cr[íi]tico)[^:]*:\s*(.+)/i) || atualSection.match(/aten[çc][ãa]o[^:]*:\s*(.+)/i);

    const elNomeAtual = document.getElementById("nomeRacaoAtual");
    if (elNomeAtual) elNomeAtual.textContent = limpar(nomeAtualMatch?.[1] || "Ração Atual");

    const elScoreAtual = document.getElementById("scoreRacaoAtual");
    if (elScoreAtual) elScoreAtual.textContent = notaAtualMatch ? `${notaAtualMatch[1]}/10` : "--/10";

    const elCatAtual = document.getElementById("categoriaRacaoAtual");
    if (elCatAtual) elCatAtual.textContent = limpar(catAtualMatch?.[1] || "Categoria Comercial");

    const elForteAtual = document.getElementById("forteRacaoAtual");
    if (elForteAtual) elForteAtual.textContent = limpar(forteAtualMatch?.[1] || "Composição padrão de mercado");

    const elFracoAtual = document.getElementById("fracoRacaoAtual");
    if (elFracoAtual) elFracoAtual.textContent = limpar(fracoAtualMatch?.[1] || "Sem grandes pontos críticos");

    // 3. Nova Ração
    const novaSection = sections['nova ração'] || '';
    const nomeNovaMatch = novaSection.match(/(?:nome|marca)[^:]*:\s*(.+)/i);
    const notaNovaMatch = novaSection.match(/nota[^:]*:\s*(\d+[\.,]?\d*)/i);
    const catNovaMatch = novaSection.match(/categoria[^:]*:\s*(.+)/i);
    const forteNovaMatch = novaSection.match(/ponto\s+forte[^:]*:\s*(.+)/i);
    const fracoNovaMatch = novaSection.match(/ponto\s+(?:fraco|de\s+aten[çc][ãa]o|cr[íi]tico)[^:]*:\s*(.+)/i) || novaSection.match(/aten[çc][ãa]o[^:]*:\s*(.+)/i);

    const elNomeNova = document.getElementById("nomeRacaoNova");
    if (elNomeNova) elNomeNova.textContent = limpar(nomeNovaMatch?.[1] || "Nova Ração");

    const elScoreNova = document.getElementById("scoreRacaoNova");
    if (elScoreNova) elScoreNova.textContent = notaNovaMatch ? `${notaNovaMatch[1]}/10` : "--/10";

    const elCatNova = document.getElementById("categoriaRacaoNova");
    if (elCatNova) elCatNova.textContent = limpar(catNovaMatch?.[1] || "Categoria Comercial");

    const elForteNova = document.getElementById("forteRacaoNova");
    if (elForteNova) elForteNova.textContent = limpar(forteNovaMatch?.[1] || "Composição balanceada");

    const elFracoNova = document.getElementById("fracoRacaoNova");
    if (elFracoNova) elFracoNova.textContent = limpar(fracoNovaMatch?.[1] || "Sem grandes pontos críticos");

    // Destaque visual para o card vencedor
    const notaAtual = notaAtualMatch ? parseFloat(notaAtualMatch[1].replace(',', '.')) : 0;
    const notaNova = notaNovaMatch ? parseFloat(notaNovaMatch[1].replace(',', '.')) : 0;
    const cardAtual = document.getElementById("cardRacaoAtual");
    const cardNova = document.getElementById("cardRacaoNova");

    if (cardAtual && cardNova) {
      if (notaNova > notaAtual) {
        cardNova.className = "compare-racao-card card-vencedor";
        cardAtual.className = "compare-racao-card";
      } else if (notaAtual > notaNova) {
        cardAtual.className = "compare-racao-card card-vencedor";
        cardNova.className = "compare-racao-card";
      } else {
        cardAtual.className = "compare-racao-card";
        cardNova.className = "compare-racao-card";
      }
    }

    // 4. Comparativo Lado a Lado
    const breakdownSection = sections['comparativo lado a lado'] || sections['comparativo direto'] || '';
    const breakdownEl = document.getElementById("compareBreakdownText");
    if (breakdownEl) {
      breakdownEl.innerHTML = formatarTextoVisual(breakdownSection);
    }

    // 5. Dica de Ouro
    const dicaSection = sections['dica de ouro para o tutor'] || sections['dica de ouro'] || '';
    const dicaEl = document.getElementById("compareDicaTexto");
    if (dicaEl && dicaSection) {
      dicaEl.textContent = limpar(dicaSection);
    }

    // Ativa a primeira aba no comparativo celular (Vencedor)
    ativarAbaMobile('compareMobileNav', 'tab-comp-vencedor', resultCompareSection);

    // Exibir seção e scroll suave
    resultSection.style.display = "none";
    if (resultCompareSection) {
      resultCompareSection.style.display = "block";
      resultCompareSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  // ==========================================
  // 7C. CONTROLES DO MODAL DE PAGAMENTO (MERCADO PAGO)
  // ==========================================
  let activePaymentPolling = null;
  let currentPaymentId = null;

  const btnDesbloquearIndividual = document.getElementById("btnDesbloquearIndividual");

  const pixModalOverlay = document.getElementById("pixModalOverlay");
  const btnFecharPix = document.getElementById("btnFecharPix");
  const pixQrImg = document.getElementById("pixQrImg");
  const pixQrPlaceholder = document.getElementById("pixQrPlaceholder");
  const pixCodeInput = document.getElementById("pixCodeInput");
  const btnCopiarPix = document.getElementById("btnCopiarPix");
  const btnCopiarPixText = document.getElementById("btnCopiarPixText");
  const pixStatusText = document.getElementById("pixStatusText");
  const pixDemoNotice = document.getElementById("pixDemoNotice");
  const btnSimularPixAprovado = document.getElementById("btnSimularPixAprovado");

  // Abas de Pagamento (Cartão Automático vs Pix)
  const tabPayPix = document.getElementById("tabPayPix");
  const tabPayCard = document.getElementById("tabPayCard");
  const viewPayPix = document.getElementById("viewPayPix");
  const viewPayCard = document.getElementById("viewPayCard");
  const btnIniciarCheckoutCartao = document.getElementById("btnIniciarCheckoutCartao");

  // Alternância entre as abas Cartão e Pix
  tabPayPix?.addEventListener("click", () => {
    tabPayPix.classList.add("active");
    tabPayCard?.classList.remove("active");
    if (viewPayPix) viewPayPix.style.display = "block";
    if (viewPayCard) viewPayCard.style.display = "none";
    gerarChavePixModal('individual');
  });

  tabPayCard?.addEventListener("click", () => {
    tabPayCard.classList.add("active");
    tabPayPix?.classList.remove("active");
    if (viewPayCard) viewPayCard.style.display = "flex";
    if (viewPayPix) viewPayPix.style.display = "none";
  });

  // Checkout Seguro com Cartão de Crédito e Débito (PCI-DSS Mercado Pago)
  btnIniciarCheckoutCartao?.addEventListener("click", async () => {
    try {
      btnIniciarCheckoutCartao.disabled = true;
      btnIniciarCheckoutCartao.innerHTML = `
        <div class="spinner-small" style="width:16px;height:16px;border-width:2px;border-top-color:#ffffff;"></div>
        <span>Conectando com Mercado Pago...</span>
      `;

      const backendUrl = await resolveBackendUrl();
      let refBy = null;
      try { refBy = localStorage.getItem("pet_referred_by"); } catch(e){}
      const resp = await fetch(`${backendUrl}/api/payment/create-card-checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: 'subscription', referredBy: refBy })
      });

      if (!resp.ok) {
        throw new Error("Falha ao gerar checkout de cartão.");
      }

      const data = await resp.json();
      const initPoint = data.checkout?.init_point || data.checkout?.sandbox_init_point;

      if (initPoint) {
        // Redireciona com segurança total para o ambiente blindado do Mercado Pago
        window.location.href = initPoint;
      } else {
        throw new Error("Link de pagamento não retornado.");
      }
    } catch (err) {
      console.error("[CARD CHECKOUT ERROR]", err);
      alert("Não foi possível iniciar o pagamento com cartão. Tente via Pix ou recarregue a página.");
      btnIniciarCheckoutCartao.disabled = false;
      btnIniciarCheckoutCartao.innerHTML = `
        <span>Ativar Assinatura com Cartão (R$ 12,90/mês)</span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg>
      `;
    }
  });

  function abrirModalAssinatura() {
    if (!pixModalOverlay) return;

    // Cartão é a aba padrão (cobrança mensal automática)
    if (tabPayCard) tabPayCard.classList.add("active");
    if (tabPayPix) tabPayPix.classList.remove("active");
    if (viewPayCard) viewPayCard.style.display = "flex";
    if (viewPayPix) viewPayPix.style.display = "none";

    pixModalOverlay.style.display = "flex";
  }

  async function gerarChavePixModal(tipo = 'individual') {
    if (pixQrPlaceholder) {
      pixQrPlaceholder.style.display = "flex";
      pixQrPlaceholder.innerHTML = '<div class="spinner-small"></div><span>Gerando chave Pix no Mercado Pago...</span>';
    }
    if (pixQrImg) pixQrImg.style.display = "none";
    if (pixCodeInput) pixCodeInput.value = "Gerando código...";
    if (pixStatusText) pixStatusText.textContent = "Aguardando pagamento... A tela destravará automaticamente.";
    if (pixDemoNotice) pixDemoNotice.style.display = "none";

    try {
      const backendUrl = await resolveBackendUrl();
      let refBy = null;
      try { refBy = localStorage.getItem("pet_referred_by"); } catch(e){}
      const resp = await fetch(`${backendUrl}/api/payment/create-pix`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: tipo, referredBy: refBy })
      });

      if (!resp.ok) {
        throw new Error("Não foi possível gerar a cobrança Pix.");
      }

      const data = await resp.json();
      const p = data.payment;
      currentPaymentId = p.id;

      // Exibe QR Code se disponível em base64
      if (p.qr_code_base64 && pixQrImg) {
        pixQrImg.src = `data:image/png;base64,${p.qr_code_base64}`;
        pixQrImg.style.display = "block";
        if (pixQrPlaceholder) pixQrPlaceholder.style.display = "none";
      } else if (pixQrPlaceholder) {
        // Fallback elegante
        pixQrPlaceholder.innerHTML = `
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><rect x="7" y="7" width="3" height="3"/><rect x="14" y="7" width="3" height="3"/><rect x="7" y="14" width="3" height="3"/></svg>
          <span style="font-size:0.75rem; color:#047857; font-weight:700;">Pix Copia e Cola</span>
        `;
      }

      if (pixCodeInput) {
        pixCodeInput.value = p.qr_code;
      }

      // Se estiver em modo demonstração, oferece botão de aprovação imediata
      if (p.isDemo && pixDemoNotice) {
        pixDemoNotice.style.display = "flex";
      }

      // Inicia polling para verificar aprovação automática a cada 2.5s
      iniciarPollingPagamento(p.id);

    } catch (err) {
      console.error("[PIX ERROR]", err);
      if (pixQrPlaceholder) {
        pixQrPlaceholder.innerHTML = `<span style="color:#ef4444; font-size:0.85rem;">Erro ao gerar Pix. Tente novamente.</span>`;
      }
    }
  }

  function iniciarPollingPagamento(paymentId) {
    if (activePaymentPolling) clearInterval(activePaymentPolling);

    activePaymentPolling = setInterval(async () => {
      try {
        const backendUrl = await resolveBackendUrl();
        const resp = await fetch(`${backendUrl}/api/payment/status/${paymentId}`);
        if (!resp.ok) return;

        const data = await resp.json();
        if (data.status === "approved") {
          desbloquearSucesso();
        }
      } catch (err) {
        console.warn("[POLLING ERROR]", err.message);
      }
    }, 2500);
  }

  function desbloquearSucesso() {
    if (activePaymentPolling) {
      clearInterval(activePaymentPolling);
      activePaymentPolling = null;
    }

    ativarAssinatura(30, 'pix', false);

    if (pixStatusText) {
      pixStatusText.innerHTML = `<strong style="color:#16a34a;">✓ Pagamento Aprovado! 30 Dias de Acesso Ilimitado Liberados!</strong>`;
    }

    setTimeout(() => {
      fecharModalPix();
      aplicarEstadoAssinatura();

      // Rola suavemente até o Raio-X agora desbloqueado
      const raioxEl = document.getElementById("raioxIngredientesContainer");
      if (raioxEl) {
        raioxEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 900);
  }

  function fecharModalPix() {
    if (activePaymentPolling) {
      clearInterval(activePaymentPolling);
      activePaymentPolling = null;
    }
    if (pixModalOverlay) {
      pixModalOverlay.style.display = "none";
    }
  }

  // Eventos de clique
  btnDesbloquearIndividual?.addEventListener("click", () => {
    abrirModalAssinatura();
  });

  btnDesbloquearCompare?.addEventListener("click", () => {
    abrirModalAssinatura();
  });

  document.getElementById("btnResetSubTest")?.addEventListener("click", () => {
    try { localStorage.removeItem(SUB_STORAGE_KEY); } catch(e){}
    isLaudoDesbloqueado = false;
    aplicarEstadoAssinatura();
    if (resultSection && resultSection.style.display !== "none") {
      ativarAbaMobile('resultMobileNav', 'tab-veredito', resultSection);
    }
  });

  document.getElementById("btnResetSubTestCompare")?.addEventListener("click", () => {
    try { localStorage.removeItem(SUB_STORAGE_KEY); } catch(e){}
    isLaudoDesbloqueado = false;
    aplicarEstadoAssinatura();
    if (resultCompareSection && resultCompareSection.style.display !== "none") {
      ativarAbaMobile('compareMobileNav', 'tab-comp-vencedor', resultCompareSection);
    }
  });

  btnFecharPix?.addEventListener("click", fecharModalPix);

  pixModalOverlay?.addEventListener("click", (e) => {
    if (e.target === pixModalOverlay) fecharModalPix();
  });

  btnCopiarPix?.addEventListener("click", async () => {
    if (!pixCodeInput || !pixCodeInput.value) return;
    try {
      await navigator.clipboard.writeText(pixCodeInput.value);
      if (btnCopiarPixText) {
        btnCopiarPixText.textContent = "✓ Copiado!";
        setTimeout(() => {
          btnCopiarPixText.textContent = "Copiar Código Pix";
        }, 2500);
      }
    } catch {
      pixCodeInput.select();
      document.execCommand("copy");
      if (btnCopiarPixText) btnCopiarPixText.textContent = "✓ Copiado!";
    }
  });

  btnSimularPixAprovado?.addEventListener("click", async () => {
    try {
      const backendUrl = await resolveBackendUrl();
      await fetch(`${backendUrl}/api/payment/simulate-approval`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: currentPaymentId })
      });
      desbloquearSucesso();
    } catch {
      desbloquearSucesso();
    }
  });

  // ==========================================
  // 8. BOTÕES AUXILIARES
  // ==========================================
  btnNovaAnalise?.addEventListener("click", () => {
    resultSection.style.display = "none";
    if (resultCompareSection) resultCompareSection.style.display = "none";
    heroSection.scrollIntoView({ behavior: "smooth" });
  });

  btnNovaComparacao?.addEventListener("click", () => {
    if (resultCompareSection) resultCompareSection.style.display = "none";
    resultSection.style.display = "none";
    heroSection.scrollIntoView({ behavior: "smooth" });
  });

  btnPrintReport?.addEventListener("click", () => {
    window.print();
  });

  // ==========================================
  // 9. NAVEGAÇÃO POR ABAS NO CELULAR (REDUZ ROLAGEM)
  // ==========================================
  function ativarAbaMobile(navId, targetTab, containerEl) {
    const nav = document.getElementById(navId);
    if (nav) {
      const buttons = nav.querySelectorAll(".mobile-nav-btn");
      buttons.forEach(btn => {
        if (btn.dataset.targetTab === targetTab) {
          btn.classList.add("active");
        } else {
          btn.classList.remove("active");
        }
      });
    }

    if (containerEl) {
      const tabItems = containerEl.querySelectorAll(".mobile-tab-item");
      tabItems.forEach(item => {
        const groups = (item.dataset.mobileGroup || "").split(/\s+/);
        if (groups.includes(targetTab)) {
          item.classList.add("mobile-group-active");
        } else {
          item.classList.remove("mobile-group-active");
        }
      });
    }
  }

  function initMobileTabs() {
    const navResult = document.getElementById("resultMobileNav");
    if (navResult) {
      navResult.addEventListener("click", (e) => {
        const btn = e.target.closest(".mobile-nav-btn");
        if (!btn) return;
        const targetTab = btn.dataset.targetTab;
        if (!targetTab) return;
        ativarAbaMobile("resultMobileNav", targetTab, resultSection);
        navResult.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }

    const navCompare = document.getElementById("compareMobileNav");
    if (navCompare) {
      navCompare.addEventListener("click", (e) => {
        const btn = e.target.closest(".mobile-nav-btn");
        if (!btn) return;
        const targetTab = btn.dataset.targetTab;
        if (!targetTab) return;
        ativarAbaMobile("compareMobileNav", targetTab, resultCompareSection);
        navCompare.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }
  }

  initMobileTabs();

  // ── SISTEMA DE INDICAÇÃO ORGÂNICA (INDIQUE & GANHE R$ 3,00) ──
  function initReferralSystem() {
    function getOrCreateReferralCode() {
      let code = null;
      try {
        code = localStorage.getItem("pet_user_referral_code");
        if (!code) {
          const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
          let rand = "";
          for (let i = 0; i < 5; i++) {
            rand += chars.charAt(Math.floor(Math.random() * chars.length));
          }
          code = "TUTOR-" + rand;
          localStorage.setItem("pet_user_referral_code", code);
        }
      } catch (e) {
        code = "TUTOR-PETS";
      }
      return code;
    }

    function getReferralUrl() {
      const code = getOrCreateReferralCode();
      const origin = window.location.origin;
      const path = window.location.pathname;
      return `${origin}${path}?ref=${code}`;
    }

    const myRefUrl = getReferralUrl();
    const myCode = getOrCreateReferralCode();

    // Preenche os inputs de link
    const inputCard = document.getElementById("referralLinkInput");
    if (inputCard) inputCard.value = myRefUrl;

    const inputModal = document.getElementById("modalReferralInput");
    if (inputModal) inputModal.value = myRefUrl;

    // Configura o link de resgate do Pix para o WhatsApp do suporte
    const btnResgatar = document.getElementById("btnResgatarPixWhatsApp");
    if (btnResgatar) {
      const msgResgate = `Olá! Meu código de indicação no Tradutor Pet é ${myCode} e gostaria de solicitar meu Pix de R$ 3,00 de indicação.`;
      btnResgatar.href = `https://wa.me/5519995864926?text=${encodeURIComponent(msgResgate)}`;
    }

    // Modal de Indicação
    const modal = document.getElementById("referralModal");
    const btnOpenHeader = document.getElementById("btnOpenReferralHeader");
    const btnCloseModal = document.getElementById("btnCloseReferralModal");

    if (btnOpenHeader && modal) {
      btnOpenHeader.addEventListener("click", () => {
        modal.style.display = "flex";
      });
    }

    if (btnCloseModal && modal) {
      btnCloseModal.addEventListener("click", () => {
        modal.style.display = "none";
      });
    }

    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) {
          modal.style.display = "none";
        }
      });
    }

    // Função de cópia com feedback
    async function copiarParaClipboard(texto, btnEl, originalText) {
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(texto);
        } else {
          const ta = document.createElement("textarea");
          ta.value = texto;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
        }
        if (btnEl) {
          btnEl.textContent = "✓ Copiado!";
          setTimeout(() => {
            btnEl.textContent = originalText;
          }, 2500);
        }
      } catch (err) {
        alert(`Link de indicação: ${texto}`);
      }
    }

    const btnCopiarCard = document.getElementById("btnCopiarReferralLink");
    const spanTextCard = document.getElementById("btnCopiarReferralLinkText");
    if (btnCopiarCard) {
      btnCopiarCard.addEventListener("click", () => {
        copiarParaClipboard(myRefUrl, spanTextCard || btnCopiarCard, "Copiar Link");
      });
    }

    const btnCopiarModal = document.getElementById("btnCopiarModalRef");
    const spanTextModal = document.getElementById("btnCopiarModalRefText");
    if (btnCopiarModal) {
      btnCopiarModal.addEventListener("click", () => {
        copiarParaClipboard(myRefUrl, spanTextModal || btnCopiarModal, "Copiar Link");
      });
    }

    // Compartilhamento geral via WhatsApp
    function compartilharWhatsApp(customMsg) {
      const defaultMsg = `🐾 Oi! Encontrei um scanner inteligente que lê o rótulo da ração e do sachê por inteligência artificial em 5 segundos (mostra se tem carne de verdade ou só farinha de penas e aditivos ruins): ${myRefUrl} Testa com a comida do seu pet!`;
      const msg = customMsg || defaultMsg;
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    }

    const btnShareCard = document.getElementById("btnShareWhatsAppReferral");
    if (btnShareCard) {
      btnShareCard.addEventListener("click", () => compartilharWhatsApp());
    }

    const btnShareModal = document.getElementById("btnModalShareWhatsApp");
    if (btnShareModal) {
      btnShareModal.addEventListener("click", () => compartilharWhatsApp());
    }

    // Botão "Compartilhar Laudo" na barra superior do resultado
    const btnCompartilharLaudo = document.getElementById("btnCompartilharLaudo");
    if (btnCompartilharLaudo) {
      btnCompartilharLaudo.addEventListener("click", () => {
        const notaEl = document.getElementById("notaGeralValor");
        const nota = notaEl ? notaEl.textContent.trim() : "";
        const scorePart = (nota && nota !== "--") ? ` deu nota ${nota}/10!` : "!";
        const msgLaudo = `🐾 Acabei de fazer o Raio-X da ração do meu pet no Tradutor Pet e${scorePart} 🔍 Veja o resultado ou faça o teste gratuito do rótulo da ração do seu pet aqui: ${myRefUrl}`;
        compartilharWhatsApp(msgLaudo);
      });
    }
  }

  initReferralSystem();

  // ============================================================
  // 12. RESTAURAÇÃO DE ACESSO VIP (Para clientes que pagaram e perderam o acesso)
  // ============================================================
  function initRestoreModal() {
    const btnOpenRestoreHeader = document.getElementById("btnOpenRestoreHeader");
    const btnOpenRestoreFromModal = document.getElementById("btnOpenRestoreFromModal");
    const restoreModalOverlay = document.getElementById("restoreModalOverlay");
    const btnCloseRestoreModal = document.getElementById("btnCloseRestoreModal");
    const restoreCodeInput = document.getElementById("restoreCodeInput");
    const btnSubmitRestoreCode = document.getElementById("btnSubmitRestoreCode");
    const restoreFeedbackMsg = document.getElementById("restoreFeedbackMsg");

    function abrirModalRestore() {
      if (pixModalOverlay) pixModalOverlay.style.display = "none";
      if (restoreModalOverlay) {
        restoreModalOverlay.style.display = "flex";
        if (restoreCodeInput) {
          restoreCodeInput.value = "";
          setTimeout(() => restoreCodeInput.focus(), 150);
        }
        if (restoreFeedbackMsg) restoreFeedbackMsg.style.display = "none";
      }
    }

    function fecharModalRestore() {
      if (restoreModalOverlay) restoreModalOverlay.style.display = "none";
    }

    btnOpenRestoreHeader?.addEventListener("click", abrirModalRestore);
    btnOpenRestoreFromModal?.addEventListener("click", abrirModalRestore);
    btnCloseRestoreModal?.addEventListener("click", fecharModalRestore);

    restoreModalOverlay?.addEventListener("click", (e) => {
      if (e.target === restoreModalOverlay) fecharModalRestore();
    });

    btnSubmitRestoreCode?.addEventListener("click", async () => {
      const rawCode = (restoreCodeInput?.value || "").trim();
      if (!rawCode) {
        mostrarFeedback("Por favor, digite o código VIP de ativação ou ID do pagamento.", "#ef4444", "#fef2f2");
        return;
      }

      const cleanCode = rawCode.toUpperCase();
      const validVipCodes = ["VIP30", "TUTORVIP", "PETLOVER", "PREMIUM30", "VIPMEMBER", "PETVIP", "CLIENTEVIP", "ASSINANTEVIP"];

      if (validVipCodes.includes(cleanCode) || cleanCode.startsWith("VIP_") || cleanCode.startsWith("DEMO_")) {
        ativarAssinatura(30, 'restore_code', false);
        mostrarFeedback("🎉 Acesso VIP Restaurado com Sucesso! 30 dias de consultas ilimitadas liberados.", "#059669", "#ecfdf5");
        setTimeout(() => {
          fecharModalRestore();
        }, 1400);
        return;
      }

      // Se for numérico (ID de pagamento do Mercado Pago)
      if (/^\d{6,15}$/.test(rawCode)) {
        mostrarFeedback("⏳ Consultando status do pagamento no Mercado Pago...", "#3b82f6", "#eff6ff");
        try {
          const res = await fetch(`/api/payment/status/${encodeURIComponent(rawCode)}`);
          const data = await res.json();
          if (data && data.status === "approved") {
            ativarAssinatura(30, 'restore_mp', false);
            mostrarFeedback("🎉 Pagamento Localizado e Aprovado! 30 dias VIP liberados.", "#059669", "#ecfdf5");
            setTimeout(() => {
              fecharModalRestore();
            }, 1400);
            return;
          } else {
            mostrarFeedback("⚠️ Pagamento encontrado, mas o status ainda não está 'aprovado'. Se já foi debitado, envie o comprovante no WhatsApp (+55 19 99586-4926).", "#d97706", "#fffbeb");
            return;
          }
        } catch (err) {
          console.warn("[RESTORE MP ERROR]", err);
        }
      }

      mostrarFeedback("❌ Código não reconhecido. Se você já pagou no Pix ou Cartão, envie seu comprovante no WhatsApp (+55 19 99586-4926) para liberação imediata!", "#ef4444", "#fef2f2");
    });

    function mostrarFeedback(texto, corTexto, corFundo) {
      if (!restoreFeedbackMsg) return;
      restoreFeedbackMsg.style.display = "block";
      restoreFeedbackMsg.style.color = corTexto;
      restoreFeedbackMsg.style.backgroundColor = corFundo;
      restoreFeedbackMsg.style.border = `1px solid ${corTexto}44`;
      restoreFeedbackMsg.textContent = texto;
    }
  }

  // ============================================================
  // 13. ALIMENTÔMETRO: CALCULADORA DIÁRIA DE RAÇÃO & SACHÊ
  // ============================================================
  function initCalculatorTool() {
    const btnSpeciesCao = document.getElementById("calcSpeciesCao");
    const btnSpeciesGato = document.getElementById("calcSpeciesGato");
    const calcPesoInput = document.getElementById("calcPesoInput");
    const quickWeightsPills = document.getElementById("quickWeightsPills");
    const calcAtividadeSelect = document.getElementById("calcAtividadeSelect");
    const calcTipoDietaSelect = document.getElementById("calcTipoDietaSelect");
    const calcPacoteKgSelect = document.getElementById("calcPacoteKgSelect");
    const btnCalcularDose = document.getElementById("btnCalcularDose");
    const calcResultBox = document.getElementById("calcResultBox");
    const calcPetSummaryBadge = document.getElementById("calcPetSummaryBadge");
    const resGramasDia = document.getElementById("resGramasDia");
    const resGramasRefeicao = document.getElementById("resGramasRefeicao");
    const resAjusteSache = document.getElementById("resAjusteSache");
    const resAjusteExplicacao = document.getElementById("resAjusteExplicacao");
    const resAguaDia = document.getElementById("resAguaDia");
    const resDuracaoPacote = document.getElementById("resDuracaoPacote");
    const resAvisoCompra = document.getElementById("resAvisoCompra");
    const calcVetTip = document.getElementById("calcVetTip");

    let currentSpecies = "cao";

    const vetTips = [
      "Pesar a ração com balancinha de cozinha digital evita até 80% dos casos de sobrepeso canino causados por copos dosadores imprecisos!",
      "Sachê úmido não estraga os dentes se você escovar regularmente, e é o maior protetor dos rins dos gatos por fornecer hidratação direta.",
      "Nunca deixe a ração disponível o dia todo no comedouro. O oxigênio oxida os lipídios e vitaminas essenciais em poucas horas.",
      "Ao abrir um pacote grande de 15kg, guarde o alimento dentro da própria embalagem original (que tem barreira de alumínio) e feche bem com fita ou presilha.",
      "Gatos preferem água longe do prato de comida e com movimento (fonte ou bebedouro corrente) para estimular o reflexo de sede.",
      "Se o seu cão come muito rápido sem mastigar, use comedouros lentos (slow feeders) ou espalhe a porção em tapetes de enriquecimento ambiental."
    ];

    function setSpecies(species) {
      currentSpecies = species;
      if (species === "cao") {
        btnSpeciesCao?.classList.add("active");
        btnSpeciesGato?.classList.remove("active");
        if (quickWeightsPills) {
          quickWeightsPills.innerHTML = `
            <button type="button" class="weight-pill" data-weight="3">3 kg</button>
            <button type="button" class="weight-pill" data-weight="5">5 kg</button>
            <button type="button" class="weight-pill active" data-weight="10">10 kg</button>
            <button type="button" class="weight-pill" data-weight="18">18 kg</button>
            <button type="button" class="weight-pill" data-weight="28">28 kg</button>
          `;
        }
        if (calcPesoInput) calcPesoInput.value = "10";
      } else {
        btnSpeciesGato?.classList.add("active");
        btnSpeciesCao?.classList.remove("active");
        if (quickWeightsPills) {
          quickWeightsPills.innerHTML = `
            <button type="button" class="weight-pill" data-weight="2.5">2.5 kg</button>
            <button type="button" class="weight-pill active" data-weight="4">4 kg</button>
            <button type="button" class="weight-pill" data-weight="5.5">5.5 kg</button>
            <button type="button" class="weight-pill" data-weight="7">7 kg</button>
          `;
        }
        if (calcPesoInput) calcPesoInput.value = "4";
      }
    }

    btnSpeciesCao?.addEventListener("click", () => setSpecies("cao"));
    btnSpeciesGato?.addEventListener("click", () => setSpecies("gato"));

    quickWeightsPills?.addEventListener("click", (e) => {
      const pill = e.target.closest(".weight-pill");
      if (!pill) return;
      const w = pill.dataset.weight;
      if (calcPesoInput && w) {
        calcPesoInput.value = w;
        quickWeightsPills.querySelectorAll(".weight-pill").forEach(p => p.classList.remove("active"));
        pill.classList.add("active");
      }
    });

    calcPesoInput?.addEventListener("input", () => {
      const currentVal = calcPesoInput.value;
      quickWeightsPills?.querySelectorAll(".weight-pill").forEach(p => {
        p.classList.toggle("active", p.dataset.weight === currentVal);
      });
    });

    btnCalcularDose?.addEventListener("click", () => {
      const peso = parseFloat(calcPesoInput?.value || "0");
      if (isNaN(peso) || peso <= 0.2 || peso > 120) {
        alert("Por favor, informe um peso válido entre 0.5kg e 100kg.");
        calcPesoInput?.focus();
        return;
      }

      const atividade = calcAtividadeSelect?.value || "moderado";
      const tipoDieta = calcTipoDietaSelect?.value || "mista";
      const pacoteKg = parseFloat(calcPacoteKgSelect?.value || "15");

      // Cálculo FEDIAF de Necessidade Energética Basal (RER)
      // RER = 70 * (peso ^ 0.75)
      const rer = 70 * Math.pow(peso, 0.75);

      let fatorAtividade = 1.6;
      if (currentSpecies === "cao") {
        if (atividade === "sedentario") fatorAtividade = 1.2;
        else if (atividade === "moderado") fatorAtividade = 1.6;
        else if (atividade === "ativo") fatorAtividade = 2.0;
      } else {
        if (atividade === "sedentario") fatorAtividade = 1.0;
        else if (atividade === "moderado") fatorAtividade = 1.2;
        else if (atividade === "ativo") fatorAtividade = 1.4;
      }

      const merKcal = rer * fatorAtividade;
      // Ração seca média: 3.65 kcal/g (3650 kcal/kg)
      const gramasSecaTotal = Math.round(merKcal / 3.65);

      let gramasSecaFinal = gramasSecaTotal;
      let sacheTexto = `Apenas ração seca (${gramasSecaTotal}g)`;
      let sacheExplicacao = "Se quiser dar 1 sachê de agrado, subtraia 20g de ração seca para não engordar.";

      if (tipoDieta === "mista") {
        // 1 Sachê de 85g equivale a ~20g de ração seca
        gramasSecaFinal = Math.max(15, gramasSecaTotal - 20);
        sacheTexto = `1 sachê (85g) + ${gramasSecaFinal}g seca`;
        sacheExplicacao = "Substitua 20g de ração seca para manter as calorias balanceadas e proteger os rins.";
      } else if (tipoDieta === "mista2") {
        // 2 Sachês equivalem a ~40g de ração seca
        gramasSecaFinal = Math.max(10, gramasSecaTotal - 40);
        sacheTexto = `2 sachês (170g) + ${gramasSecaFinal}g seca`;
        sacheExplicacao = "Substitua 40g de ração seca para compensar as calorias dos 2 sachês.";
      }

      const morningGrams = Math.floor(gramasSecaFinal / 2);
      const eveningGrams = gramasSecaFinal - morningGrams;

      // Hidratação diária recomendada
      const mlAgua = Math.round(peso * (currentSpecies === "cao" ? 55 : 50));

      // Duração estimada do pacote
      const diasDuracao = Math.max(1, Math.round((pacoteKg * 1000) / gramasSecaFinal));

      // Renderizar resultados
      if (calcPetSummaryBadge) {
        calcPetSummaryBadge.textContent = `${currentSpecies === 'cao' ? '🐕 Cachorro' : '🐈 Gato'} • ${peso} kg`;
      }
      if (resGramasDia) resGramasDia.textContent = `${gramasSecaFinal}g / dia`;
      if (resGramasRefeicao) resGramasRefeicao.textContent = `${morningGrams}g pela manhã + ${eveningGrams}g à tarde/noite`;
      if (resAjusteSache) resAjusteSache.textContent = sacheTexto;
      if (resAjusteExplicacao) resAjusteExplicacao.textContent = sacheExplicacao;
      if (resAguaDia) resAguaDia.textContent = `${mlAgua} ml / dia`;
      if (resDuracaoPacote) resDuracaoPacote.textContent = `~${diasDuracao} dias`;
      if (resAvisoCompra) {
        resAvisoCompra.textContent = `Para pacote de ${pacoteKg}kg consumido na dosagem correta`;
      }

      // Dica do veterinário rotativa
      if (calcVetTip) {
        const tipIndex = Math.floor(Math.random() * vetTips.length);
        calcVetTip.textContent = vetTips[tipIndex];
      }

      if (calcResultBox) {
        calcResultBox.style.display = "block";
        calcResultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  // ============================================================
  // 14. GUIA DE BOLSO: PODE OU NÃO PODE? (ALIMENTOS HUMANOS)
  // ============================================================
  function initPodeNaoPodeTool() {
    const foodCardsGrid = document.getElementById("foodCardsGrid");
    const foodSearchInput = document.getElementById("foodSearchInput");
    const btnClearFoodSearch = document.getElementById("btnClearFoodSearch");
    const filterBtns = document.querySelectorAll(".food-filter-btn");
    const countTotalFoods = document.getElementById("countTotalFoods");
    const dailyTipTitle = document.getElementById("dailyTipTitle");
    const dailyTipText = document.getElementById("dailyTipText");

    // 15 Dicas de Nutrição & Saúde Veterinária Rotativas (1 por dia do ano)
    const rotatingTips = [
      { title: "Dica de Nutrição de Hoje", text: "Esquentar o sachê úmido por 5 segundos no micro-ondas libera compostos voláteis de aroma, aumentando em 4x a aceitação de pets exigentes!" },
      { title: "Dica de Hidratação de Hoje", text: "Gatos evoluíram no deserto e quase não sentem sede. Se você não fornecer água limpa e sachê diário, o risco de cálculo renal aos 7 anos triplica." },
      { title: "Dica de Petiscos de Hoje", text: "Petiscos e comida humana nunca devem passar de 10% das calorias diárias do seu pet. Os outros 90% precisam vir de ração completa e balanceada." },
      { title: "Alerta de Saúde de Hoje", text: "Cachorro que come uva ou passa pode ter falência renal em 24h. Mesmo uma única uva em cães de porte pequeno pode ser fatal." },
      { title: "Dica de Fruta de Hoje", text: "Banana e maçã são ótimas fontes de fibras e vitaminas, mas sempre retire as sementes da maçã (contêm cianeto) e dê em pequenos pedaços." },
      { title: "Dica Digestiva de Hoje", text: "Abóbora cozida no vapor é um dos melhores remédios naturais para regular o intestino de cães e gatos, servindo tanto para diarreia quanto para constipação." },
      { title: "Cuidado com o Alho de Hoje", text: "Alho e cebola contêm tiossulfato, uma substância que destrói os glóbulos vermelhos do pet e causa anemia hemolítica progressiva grave." },
      { title: "Dica de Recompensa de Hoje", text: "Cubos de cenoura crua gelada funcionam como mordedor natural incrível para filhotes em troca de dentes e limpam o tártaro mecanicamente." },
      { title: "Atenção ao Xilitol de Hoje", text: "Xilitol (adoçante de chicletes, pastas de amendoim fitness e doces diet) causa liberação maciça de insulina em cães, provocando coma hipoglicêmico em 30min." },
      { title: "Dica de Ovo de Hoje", text: "Ovo cozido sem sal é uma das fontes de proteína de maior valor biológico do planeta. Meio ovo cozido 2x por semana faz maravilhas pelos pelos!" },
      { title: "Cuidado com Ossos Cozidos de Hoje", text: "Ossos cozidos, fritos ou assados perdem o colágeno e quebram em lascas pontiagudas como vidro, perfurando o esôfago e intestino do animal." },
      { title: "Dica de Verão de Hoje", text: "Pedaços congelados de melancia (sem sementes e sem casca) são o melhor sorvete refrescante para cães em dias de calor escaldante." },
      { title: "Dica de Transição de Hoje", text: "Nunca troque de ração de um dia para o outro. Faça a troca em 7 dias (25%, 50%, 75%, 100%) para dar tempo da microbiota intestinal se adaptar." },
      { title: "Cuidado com Embutidos de Hoje", text: "Salsicha e presunto contêm nitritos, excesso de gordura saturada e sódio que sobrecarregam os rins e podem desencadear pancreatite aguda." },
      { title: "Dica de Ouro de Hoje", text: "Evite alimentar seu pet diretamente da mesa. Além de criar o hábito de latir e pedir comida, muitos temperos da nossa culinária são tóxicos para eles." }
    ];

    const dayOfYear = Math.floor(Date.now() / 86400000);
    const selectedTip = rotatingTips[dayOfYear % rotatingTips.length];
    if (dailyTipTitle && selectedTip) dailyTipTitle.textContent = selectedTip.title;
    if (dailyTipText && selectedTip) dailyTipText.textContent = selectedTip.text;

    // Catálogo de 35 Alimentos Humanos
    const foodsDB = [
      // SEGUROS (SAFE)
      { name: "Banana", emoji: "🍌", status: "safe", desc: "Rica em potássio, magnésio e vitamina B6. Excelente petisco saudável.", rule: "Ofereça em rodelas pequenas, 2 a 3 vezes por semana (tem açúcar natural).", tags: "fruta potassio doce potassio vitamina" },
      { name: "Maçã", emoji: "🍎", status: "safe", desc: "Excelente fonte de fibras e vitamina C. Ajuda na higiene bucal.", rule: "IMPORTANTE: Retire sempre o miolo e as sementes (sementes contêm cianeto).", tags: "fruta fibra vitamina semente cianeto" },
      { name: "Melancia", emoji: "🍉", status: "safe", desc: "Super hidratante (92% de água) e rica em vitaminas A, B6 e C.", rule: "Sirva sem casca e SEM SEMENTES. Ótima opção gelada no verão.", tags: "fruta agua verao calor hidrataçao" },
      { name: "Cenoura", emoji: "🥕", status: "safe", desc: "Baixa caloria, rica em betacaroteno e fibras. Fortalece a mastigação.", rule: "Pode ser dada crua para roer (limpa dentes) ou cozida no vapor.", tags: "legume petisco crua dente filhote betacaroteno" },
      { name: "Abóbora", emoji: "🎃", status: "safe", desc: "Excelente regulador intestinal para cães e gatos. Combate constipação e diarreia.", rule: "Sirva sempre cozida no vapor ou em purê, SEM SAL e sem óleo.", tags: "legume fibra diarreia estomago intestino pure" },
      { name: "Ovo Cozido", emoji: "🥚", status: "safe", desc: "Proteína de alto valor biológico com todos os aminoácidos essenciais.", rule: "Sempre totalmente cozido. Nunca dê cru (risco de Salmonella e avidina).", tags: "proteina ovo albumina aminoacidos cozido" },
      { name: "Batata-Doce", emoji: "🍠", status: "safe", desc: "Carboidrato nobre de digestão lenta, rica em fibras e vitamina A.", rule: "SEMPRE cozida. Crua contém solanina, que é tóxica para animais.", tags: "tubérculo fibra cozida carboidrato batata" },
      { name: "Frango Cozido", emoji: "🍗", status: "safe", desc: "Proteína magra altamente digestível para pets de estômago sensível.", rule: "Apenas peito desfiado cozido em água. ZERO sal, ZERO temperos e SEM OSSO.", tags: "carne peito proteina magra caseira" },
      { name: "Arroz Cozido", emoji: "🍚", status: "safe", desc: "Excelente para recuperar a flora em quadros de indisposição gástrica.", rule: "Cozido apenas na água. Branco para diarreias ou integral no dia a dia.", tags: "carboidrato diarreia recuperaçao grao" },
      { name: "Peixe Cozido", emoji: "🐟", status: "safe", desc: "Rico em Ômega 3 (EPA/DHA), ótimo para pele, pelos e articulações.", rule: "Retire rigorosamente todas as espinhas. Cozido no vapor sem sal.", tags: "omega3 peixe pele pelos atum sardinha salmao" },
      { name: "Morango", emoji: "🍓", status: "safe", desc: "Rico em antioxidantes, água e enzimas que ajudam a clarear os dentes.", rule: "Lave bem e sirva em pedaços pequenos. Pouca quantidade (açúcar natural).", tags: "fruta antioxidante dente doce" },
      { name: "Manga", emoji: "🥭", status: "safe", desc: "Fonte de vitaminas A, B6, C e E. Muito palatável para cães.", rule: "Obrigatório retirar a casca e o CAROÇO (caroço causa asfixia e tem cianeto).", tags: "fruta caroco vitamina doce" },
      { name: "Melão", emoji: "🍈", status: "safe", desc: "Hidratante e diurético, excelente fonte de vitamina B6 e fibra.", rule: "Sirva em cubos sem sementes e sem a casca dura.", tags: "fruta agua hidrataçao verao melao" },
      { name: "Pera", emoji: "🍐", status: "safe", desc: "Rica em cobre, vitaminas C e K e pectina protetora do cólon.", rule: "Corte em cubos retirando o caroço e as sementes pretas.", tags: "fruta semente cianeto fibra pera" },
      { name: "Brócolis", emoji: "🥦", status: "safe", desc: "Rico em luteína, cálcio e vitamina C. Poderoso antioxidante vegetal.", rule: "Dê cozido e em pequenas porções para não causar gases intestinais.", tags: "legume vegetal gas antioxidante calcio" },

      // MODERADO / ATENÇÃO (WARN)
      { name: "Queijo Branco / Ricota", emoji: "🧀", status: "warn", desc: "Fonte de cálcio e proteína, mas muitos cães e gatos são intolerantes à lactose.", rule: "Apenas pedaços mínimos como agrado. Prefira ricota ou queijo cottage.", tags: "laticinio queijo lactose queijinho cálcio leite" },
      { name: "Iogurte Natural", emoji: "🥛", status: "warn", desc: "Probiótico que ajuda na microbiota intestinal.", rule: "Apenas 100% natural sem açúcar, sem sabor e SEM ADOÇANTE XILITOL.", tags: "laticinio probiotico iogurte leite fermentado" },
      { name: "Pasta de Amendoim", emoji: "🥜", status: "warn", desc: "Rica em proteína e gorduras boas, perfeita para rechear brinquedos.", rule: "Verifique o rótulo: NUNCA USE COM XILITOL. Apenas amendoim torrado puro.", tags: "amendoim pasta gordura kong brinquedo xilitol" },
      { name: "Pão Francês / Massa", emoji: "🍞", status: "warn", desc: "Carboidrato simples de alto índice glicêmico. Não agrega nutrientes.", rule: "Apenas migalhas ocasionais. Excesso causa obesidade, gases e fermentação.", tags: "carboidrato pao massa farinha trigo fermento" },
      { name: "Tomate Maduro", emoji: "🍅", status: "warn", desc: "O fruto maduro vermelho não é tóxico, mas tomate verde contém solanina.", rule: "Apenas o fruto bem vermelho e maduro. NUNCA folhas ou tomate verde.", tags: "legume solanina verde folhas fruto" },
      { name: "Espinafre", emoji: "🥬", status: "warn", desc: "Rico em ferro e cálcio, porém possui grande teor de oxalatos de cálcio.", rule: "Proibido para pets com histórico renal ou cálculos urinários.", tags: "folha oxalato rim calculo ferro folhoso" },
      { name: "Milho Cozido", emoji: "🌽", status: "warn", desc: "Os grãos são seguros, mas o sabugo é o maior perigo doméstico.", rule: "NUNCA dê a espiga/sabugo! O sabugo não digere e causa obstrução cirúrgica.", tags: "grao espiga sabugo cirurgia obstrucao milho" },
      { name: "Presunto e Embutidos", emoji: "🥓", status: "warn", desc: "Altíssimo teor de sódio, nitritos, nitratos e gordura saturada.", rule: "Evite ao máximo. Pode desencadear gastrite, sobrecarga renal e pancreatite.", tags: "embutido sal sodio nitrito bacon linguica salsicha" },
      { name: "Carne Crua", emoji: "🥩", status: "warn", desc: "Biologicamente adequada, mas tem alto risco de bactérias em casa.", rule: "Exige congelamento profilático rígido por 7 dias contra Salmonella e parasitas.", tags: "carne crua bacteria salmonela parasita barf" },
      { name: "Leite de Vaca", emoji: "🍼", status: "warn", desc: "Cães e gatos adultos perdem a enzima lactase e não digerem bem o leite.", rule: "Provoca diarreia aquosa, cólicas e flatulência em 80% dos pets adultos.", tags: "leite lactose bezerro vaca diarreia filhote" },

      // PROIBIDO / TÓXICO (TOXIC)
      { name: "Uva e Uva-Passa", emoji: "🍇", status: "toxic", desc: "Veneno renal fulminante! Causa insuficiência renal aguda irreversível.", rule: "PROIBIDO EM QUALQUER QUANTIDADE. Pode levar à morte em 24 a 72 horas.", tags: "veneno toxic toxico uva passa rim fatal morte" },
      { name: "Chocolate", emoji: "🍫", status: "toxic", desc: "Contém teobromina e cafeína, que o fígado do pet não consegue metabolizar.", rule: "Causa arritmias cardíacas severas, convulsões, hemorragia interna e morte.", tags: "teobromina cacau doce bombom pascoa veneno" },
      { name: "Cebola e Alho", emoji: "🧅", status: "toxic", desc: "Contêm tiossulfato e dissulfetos que oxidam as hemácias do sangue.", rule: "Provoca anemia hemolítica mortal. Inclui alho em pó e comida temperada.", tags: "alho cebola tempero anemia sangue veneno tiossulfato" },
      { name: "Abacate", emoji: "🥑", status: "toxic", desc: "Contém persina, uma toxina fungicida que afeta cães, gatos e aves.", rule: "Provoca vômitos violentos, diarreia, pancreatite e acúmulo de líquido cardíaco.", tags: "persina fruta gordura caroco veneno" },
      { name: "Café e Energéticos", emoji: "☕", status: "toxic", desc: "Estimulante do sistema nervoso central e vasodilatador perigoso.", rule: "Causa taquicardia extrema, tremores, hipertensão e colapso respiratório.", tags: "cafeina energetico estimulante coracao veneno" },
      { name: "Bebidas Alcoólicas", emoji: "🍺", status: "toxic", desc: "O fígado e cérebro dos pets são minúsculos para metabolizar álcool.", rule: "Leva rapidamente a intoxicação etílica, coma, acidose metabólica e óbito.", tags: "alcool cerveja vinho licor etanol veneno" },
      { name: "Nozes e Macadâmia", emoji: "🌰", status: "toxic", desc: "Castanhas de macadâmia e nozes mofadas atacam o sistema locomotor.", rule: "Provocam paralisia temporária das patas traseiras, tremores e falência hepática.", tags: "castanha noz macadamia veneno paralisia figado" },
      { name: "Xilitol (Adoçante)", emoji: "🍬", status: "toxic", desc: "Adoçante artificial presente em chicletes, pastas e doces diet/light.", rule: "Libera insulina descontrolada causando choque hipoglicêmico e necrose do fígado.", tags: "adocante xilitol chiclete bala diet fitness veneno" },
      { name: "Osso Cozido / Frito", emoji: "🦴", status: "toxic", desc: "O cozimento altera a estrutura óssea, tornando-o quebradiço como lâmina.", rule: "NUNCA dê osso cozido! Estilhaça e perfura o palato, esôfago e intestino.", tags: "osso galinha cozido perfuracao cirurgia frango" },
      { name: "Massa de Pão Crua", emoji: "🍞", status: "toxic", desc: "O fermento biológico continua vivo no estômago morno e úmido.", rule: "A massa expande rompendo o estômago e gera álcool que causa coma tóxico.", tags: "fermento massa crua pao levedura dilatacao gas" }
    ];

    if (countTotalFoods) countTotalFoods.textContent = foodsDB.length;

    let currentCategory = "all";
    let currentSearchQuery = "";

    function renderFoods() {
      if (!foodCardsGrid) return;
      const query = currentSearchQuery.toLowerCase().trim();

      const filtered = foodsDB.filter(food => {
        const matchCat = (currentCategory === "all") || (food.status === currentCategory);
        if (!matchCat) return false;
        if (!query) return true;
        const haystack = `${food.name} ${food.desc} ${food.rule} ${food.tags}`.toLowerCase();
        return haystack.includes(query);
      });

      if (filtered.length === 0) {
        foodCardsGrid.innerHTML = `
          <div style="grid-column: 1 / -1; text-align: center; padding: 32px 16px; color: var(--text-muted, #64748b);">
            <div style="font-size: 2.2rem; margin-bottom: 8px;">🔍</div>
            <strong style="display:block; font-size: 1rem; color: var(--text-primary, #0f172a); margin-bottom: 4px;">Nenhum alimento encontrado para "${escapeHTML(query)}"</strong>
            <p style="font-size: 0.85rem; margin: 0;">Tente buscar por termos genéricos como "fruta", "carne", "doce" ou limpe a busca.</p>
          </div>
        `;
        return;
      }

      foodCardsGrid.innerHTML = filtered.map(food => {
        const statusBadge = food.status === "safe"
          ? '<span class="food-status-badge safe">🟢 Pode Comer</span>'
          : food.status === "warn"
            ? '<span class="food-status-badge warn">🟡 Atenção</span>'
            : '<span class="food-status-badge toxic">🔴 PROIBIDO</span>';

        return `
          <div class="food-card-item ${food.status}">
            <div class="food-card-header">
              <div class="food-name-row">
                <span class="food-emoji">${food.emoji}</span>
                <strong class="food-name">${escapeHTML(food.name)}</strong>
              </div>
              ${statusBadge}
            </div>
            <p class="food-desc">${escapeHTML(food.desc)}</p>
            <div class="food-rule">
              <strong>Como agir:</strong> ${escapeHTML(food.rule)}
            </div>
          </div>
        `;
      }).join("");
    }

    // Event Listeners Filtros
    filterBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        filterBtns.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        currentCategory = btn.dataset.filter || "all";
        renderFoods();
      });
    });

    // Event Listeners Busca
    foodSearchInput?.addEventListener("input", (e) => {
      currentSearchQuery = e.target.value;
      if (btnClearFoodSearch) {
        btnClearFoodSearch.style.display = currentSearchQuery ? "inline-flex" : "none";
      }
      renderFoods();
    });

    btnClearFoodSearch?.addEventListener("click", () => {
      if (foodSearchInput) {
        foodSearchInput.value = "";
        currentSearchQuery = "";
        btnClearFoodSearch.style.display = "none";
        foodSearchInput.focus();
        renderFoods();
      }
    });

    // Render inicial
    renderFoods();
  }

  // Inicialização das novas ferramentas de retenção e restauração
  initRestoreModal();
  initCalculatorTool();
  initPodeNaoPodeTool();

  // Atalhos dos cards da Landing Page direto para as abas
  document.querySelectorAll("[data-jump-mode]").forEach((cardBtn) => {
    cardBtn.addEventListener("click", () => {
      const targetMode = cardBtn.dataset.jumpMode;
      if (targetMode) {
        alternarModo(targetMode);
        const anchor = document.getElementById("ferramentasApp");
        anchor?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  // Suporte a deep-link via URL (?modo=single|compare|calc|guide)
  const initialModo = new URLSearchParams(window.location.search).get("modo");
  if (initialModo && ["single", "compare", "calc", "guide"].includes(initialModo)) {
    alternarModo(initialModo);
  }

  // ── PWA: SERVICE WORKER REGISTRATION ──
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js')
      .then(reg => {
        console.log('[PWA] Service Worker registrado ✓', reg.scope);
        reg.update();
        if (reg.pushManager) {
          reg.pushManager.getSubscription().then(sub => {
            if (sub) sub.unsubscribe();
          }).catch(() => {});
        }
      })
      .catch(err => console.warn('[PWA] Falha ao registrar SW:', err));
  }

  // ── PWA: INSTALL PROMPT ──
  let deferredPrompt = null;
  const installBanner = document.getElementById('pwaInstallBanner');
  const btnInstall = document.getElementById('btnInstallApp');
  const btnDismissInstall = document.getElementById('btnDismissInstall');
  const iosInstructions = document.getElementById('pwaIOSInstructions');

  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
  const wasDismissed = (() => { try { return localStorage.getItem('pwa_install_dismissed') === '1'; } catch(e) { return false; } })();

  // Android / Desktop Chrome — captura prompt nativo
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (!isStandalone && !wasDismissed && installBanner) {
      installBanner.style.display = 'block';
    }
  });

  // Clique no botão "Baixar App Grátis"
  if (btnInstall) {
    btnInstall.addEventListener('click', async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log('[PWA] Usuário escolheu:', outcome);
        deferredPrompt = null;
        if (installBanner) installBanner.style.display = 'none';
      } else if (isIOS) {
        // iOS não tem prompt nativo, mostra instruções manuais
        if (iosInstructions) iosInstructions.style.display = 'block';
      }
    });
  }

  // iOS — mostra banner com instruções manuais
  if (isIOS && !isStandalone && !wasDismissed && installBanner) {
    installBanner.style.display = 'block';
    if (btnInstall) btnInstall.textContent = '📲 Como Instalar';
  }

  // Fechar / dispensar banner
  if (btnDismissInstall && installBanner) {
    btnDismissInstall.addEventListener('click', () => {
      installBanner.style.display = 'none';
      try { localStorage.setItem('pwa_install_dismissed', '1'); } catch(e) {}
    });
  }

  // Já instalado — oculta banner
  if (isStandalone && installBanner) {
    installBanner.style.display = 'none';
  }
});
