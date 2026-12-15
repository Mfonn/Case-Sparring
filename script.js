(() => {
  const byId = (id) => document.getElementById(id);
  const btnText = byId("btn-text");
  const btnContrast = byId("btn-contrast");

  function setToggle(button, className) {
    const enabled = document.body.classList.toggle(className);
    button.classList.toggle("active", enabled);
    button.setAttribute("aria-pressed", String(enabled));
  }
  btnText.addEventListener("click", () => setToggle(btnText, "large-text"));
  btnContrast.addEventListener("click", () => setToggle(btnContrast, "high-contrast"));

  const previewImg = byId("preview-img");
  const imageStatus = byId("image-status");
  byId("image-preset").addEventListener("change", (event) => {
    previewImg.src = event.target.value;
  });
  previewImg.addEventListener("load", () => { imageStatus.hidden = true; });
  previewImg.addEventListener("error", () => { imageStatus.hidden = false; });
  let uploadedImageUrl = null;
  byId("image-upload").addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    if (uploadedImageUrl) URL.revokeObjectURL(uploadedImageUrl);
    uploadedImageUrl = URL.createObjectURL(file);
    previewImg.src = uploadedImageUrl;
  });

  function setupRecorder(buttonId, statusId, audioId, textId, idleLabel, activeLabel) {
    const button = byId(buttonId);
    const status = byId(statusId);
    const audio = byId(audioId);
    const textarea = byId(textId);
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recorder = null;
    let recognition = null;
    let stream = null;
    let chunks = [];
    let audioUrl = null;
    let recording = false;

    function stop() {
      recording = false;
      if (recorder && recorder.state !== "inactive") recorder.stop();
      if (recognition) {
        try { recognition.stop(); } catch (_) { /* Recognition may already be stopped. */ }
      }
      button.textContent = idleLabel;
      button.classList.remove("recording");
      button.setAttribute("aria-pressed", "false");
      status.textContent = "Recording stopped (in memory only).";
    }

    button.addEventListener("click", async () => {
      if (recording) { stop(); return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) {
        status.textContent = "Audio recording is not supported in this browser.";
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        chunks = [];
        recorder = new MediaRecorder(stream);
        recorder.addEventListener("dataavailable", (event) => {
          if (event.data.size > 0) chunks.push(event.data);
        });
        recorder.addEventListener("stop", () => {
          if (audioUrl) URL.revokeObjectURL(audioUrl);
          audioUrl = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || "audio/webm" }));
          audio.src = audioUrl;
          audio.hidden = false;
          if (stream) stream.getTracks().forEach((track) => track.stop());
          stream = null;
        });
        recorder.start();
        if (SpeechRecognition && textarea) {
          recognition = new SpeechRecognition();
          recognition.continuous = true;
          recognition.onresult = (event) => {
            let transcript = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
              if (event.results[i].isFinal) transcript += event.results[i][0].transcript + " ";
            }
            if (transcript.trim()) textarea.value = `${textarea.value.trim()} ${transcript.trim()}`.trim();
          };
          try { recognition.start(); } catch (_) { /* Audio recording remains available without transcription. */ }
        }
        recording = true;
        button.textContent = activeLabel;
        button.classList.add("recording");
        button.setAttribute("aria-pressed", "true");
        status.textContent = "Recording... tap again to stop.";
      } catch (_) {
        if (stream) stream.getTracks().forEach((track) => track.stop());
        stream = null;
        status.textContent = "Microphone blocked or unavailable.";
      }
    });

    return () => {
      if (recording) stop();
      if (recorder && recorder.state !== "inactive") recorder.stop();
      if (stream) stream.getTracks().forEach((track) => track.stop());
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      audioUrl = null;
      audio.pause();
      audio.removeAttribute("src");
      audio.hidden = true;
      status.textContent = "Cleared.";
    };
  }

  const resetCaseRecorder = setupRecorder("rec-case-btn", "rec-case-status", "rec-case-audio", "case-notes", "Tap to record case", "Stop recording case");
  const resetBriefingRecorder = setupRecorder("rec-thoughts-btn", "rec-thoughts-status", "rec-thoughts-audio", "consultant-notes", "Tap to record briefing", "Stop recording briefing");

  byId("add-link").addEventListener("click", () => {
    const titleInput = byId("ref-title");
    const urlInput = byId("ref-url");
    const rawUrl = urlInput.value.trim();
    if (!rawUrl) return;
    let parsedUrl;
    try { parsedUrl = new URL(rawUrl); } catch (_) { urlInput.setCustomValidity("Enter a valid URL."); urlInput.reportValidity(); return; }
    if (parsedUrl.protocol !== "https:" && parsedUrl.protocol !== "http:") {
      urlInput.setCustomValidity("Use an http or https link.");
      urlInput.reportValidity();
      return;
    }
    urlInput.setCustomValidity("");
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = parsedUrl.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = titleInput.value.trim() || parsedUrl.href;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "small-button";
    remove.textContent = "Remove";
    remove.setAttribute("aria-label", `Remove reference ${link.textContent}`);
    remove.addEventListener("click", () => item.remove());
    item.append(link, remove);
    byId("link-list").appendChild(item);
    titleInput.value = "";
    urlInput.value = "";
  });

  function buildLocalPrompts(specialty, approach, combinedText, sliceName) {
    const approachLabel = approach || "your planned direct approach";
    const cards = [];
    if (specialty === "neurosurgery") {
      cards.push(["Neuronavigation & trajectory corridor", `For ${approachLabel} using ${sliceName}, what eloquent cortex, white-matter tracts, or perforating vessels may lie along the entry trajectory, and how will you verify registration accuracy?`]);
      cards.push(["Brain shift & landmark redundancy", "If navigation accuracy drifts during the procedure, which anatomical landmarks will you use to reassess your orientation?"]);
    } else if (specialty === "urology") {
      cards.push(["Urologic plane & vascular control", `For ${approachLabel}, which anatomical relationships and potential variants should the team explicitly review before proceeding?`]);
      cards.push(["Anatomical variant check", "Could accessory vessels, duplicated collecting systems, prior surgery, or scarring affect the planned access or exposure?"]);
    } else if (specialty === "pediatrics") {
      cards.push(["Pediatric scale & physiological reserve", `For ${approachLabel}, what age- and size-specific equipment, monitoring, and team preparations should be confirmed?`]);
      cards.push(["Congenital anatomy & growth impact", "Are associated congenital anomalies or growth-sensitive structures relevant to the planned corridor?"]);
    } else {
      cards.push(["Direct approach & exposure", `Does ${approachLabel} provide the intended visualization while limiting avoidable disruption, and what alternatives should the team be prepared to discuss?`]);
    }
    if (/direct|approach|trajectory|corridor/.test(combinedText)) {
      cards.unshift(["Approach trade-off", `What is the main limitation of ${approachLabel} compared with an alternative, and what would prompt the team to reassess?`]);
    }
    if (/bleed|vessel|sinus|artery|vascular/.test(combinedText)) {
      cards.unshift(["Vascular contingency discussion", "If unexpected bleeding occurs, what roles, equipment, and escalation plan should the team confirm in advance?"]);
    }
    if (/gait|ventricle|hydrocephalus/.test(combinedText)) {
      cards.unshift(["Imaging review & contingency", "Which imaging findings could change the planned sequence, and how will the team communicate a need to reassess? "]);
    }
    cards.push(["Huddle challenge", "What key assumption, uncertainty, or potential delay should the team discuss before starting?"]);
    return cards;
  }

  function showPrompts(prompts) {
    const container = byId("suggestions-container");
    container.replaceChildren();
    prompts.forEach((prompt) => {
      const card = document.createElement("div");
      card.className = "suggestion-card";
      const title = document.createElement("strong");
      title.textContent = `${prompt[0]}: `;
      card.append(title, document.createTextNode(prompt[1]));
      container.appendChild(card);
    });
  }

  byId("generate-suggestions").addEventListener("click", async () => {
    const specialty = byId("specialty-select").value;
    const approach = byId("approach-input").value.trim();
    const caseNotes = byId("case-notes").value.trim();
    const consultantNotes = byId("consultant-notes").value.trim();
    const combinedText = `${approach} ${caseNotes} ${consultantNotes}`.toLowerCase();
    const sliceName = byId("image-preset").selectedOptions[0].text;
    const endpoint = byId("api-endpoint").value.trim();
    const status = byId("gen-status");
    const fallback = () => showPrompts(buildLocalPrompts(specialty, approach, combinedText, sliceName));

    if (endpoint) {
      status.textContent = "Contacting the configured local endpoint...";
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ specialty, approach, caseNotes, consultantNotes, sliceName })
        });
        if (!response.ok) throw new Error("Endpoint request failed");
        const data = await response.json();
        if (Array.isArray(data.prompts) && data.prompts.length) {
          const prompts = data.prompts.filter((item) => item && typeof item.title === "string" && typeof item.body === "string").map((item) => [item.title, item.body]);
          if (prompts.length) {
            showPrompts(prompts);
            status.textContent = "Prompts generated by the configured local endpoint.";
            return;
          }
        }
        status.textContent = "Endpoint returned no usable prompts; showing offline reflection prompts.";
      } catch (_) {
        status.textContent = "Local endpoint unavailable; showing offline reflection prompts.";
      }
    } else {
      status.textContent = "Showing offline reflection prompts.";
    }
    fallback();
  });

  byId("btn-clear").addEventListener("click", () => {
    byId("specialty-select").value = "neurosurgery";
    byId("approach-input").value = "";
    byId("case-notes").value = "";
    byId("consultant-notes").value = "";
    byId("ref-title").value = "";
    byId("ref-url").value = "";
    byId("link-list").replaceChildren();
    byId("image-upload").value = "";
    if (uploadedImageUrl) URL.revokeObjectURL(uploadedImageUrl);
    uploadedImageUrl = null;
    const preset = byId("image-preset");
    preset.value = "assets/brain_case_1_slice_3.webp";
    previewImg.src = preset.value;
    byId("gen-status").textContent = "";
    showPrompts([
      ["Direct approach justification", "What makes your chosen corridor preferable to an alternative, and which critical structures are close to the path?"],
      ["OR time & registration drift check", "If navigation accuracy degrades, which fixed anatomical landmarks will you rely on?"],
      ["Premature closure check", "What finding would prompt the team to reassess the exposure or planned alternative?"]
    ]);
    resetCaseRecorder();
    resetBriefingRecorder();
  });
})();
