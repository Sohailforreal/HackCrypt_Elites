document.addEventListener("DOMContentLoaded", () => {
  const video = document.getElementById("video");
  const canvas = document.getElementById("overlay");
  const statusText = document.getElementById("status");
  const captureBtn = document.getElementById("captureBtn");
  const countText = document.getElementById("count");

  let registeredDescriptors = [];
  const MAX_SAMPLES = 5;
  let detectionRunning = false;

  // ---------- CAMERA ----------
  async function startCamera() {
    statusText.innerText = "Starting camera...";
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
  }

  // ---------- MODELS ----------
  async function loadModels() {
  try {
    statusText.innerText = "Loading Tiny Face Detector...";
    await faceapi.nets.tinyFaceDetector.loadFromUri("/models");

    statusText.innerText = "Loading Face Landmarks...";
    await faceapi.nets.faceLandmark68Net.loadFromUri("/models");

    statusText.innerText = "Loading Face Recognition...";
    await faceapi.nets.faceRecognitionNet.loadFromUri("/models");

    statusText.innerText = "All models loaded ✅";
    startDetection();
    captureBtn.disabled = false;
  } catch (err) {
    statusText.innerText = "Model loading failed ❌";
    alert("Model loading error. Check console.");
    console.error(err);
  }
}
  
  

  // ---------- DETECTION LOOP ----------
  function startDetection() {
    if (detectionRunning) return;
    detectionRunning = true;

    canvas.width = video.offsetWidth;
    canvas.height = video.offsetHeight;

    const ctx = canvas.getContext("2d");

    setInterval(async () => {
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptors();

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (detections.length === 0) {
        statusText.innerText = "No face detected ❌";
      } else if (detections.length > 1) {
        statusText.innerText = "Multiple faces detected ❌";
      } else {
        statusText.innerText = "One face detected ✅";
        faceapi.draw.drawDetections(canvas, detections);
      }
    }, 700);
  }

  // ---------- FACE REGISTRATION ----------
  captureBtn.addEventListener("click", async () => {
  const detections = await faceapi
    .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptors();

  if (detections.length !== 1) {
    statusText.innerText = "Ensure exactly ONE face ❌";
    return;
  }

  // ✅ Push AFTER detection
  registeredDescriptors.push(Array.from(detections[0].descriptor));

  countText.innerText = `Captured: ${registeredDescriptors.length} / ${MAX_SAMPLES}`;
  statusText.innerText = "Face sample captured ✅";

  // ✅ Save ONLY when 5 samples are reached
  if (registeredDescriptors.length === MAX_SAMPLES) {
    captureBtn.disabled = true;
    statusText.innerText = "Saving face data...";
    await saveFaceToDB();
  }
});
  
  
  
  
  async function saveFaceToDB() {
  const studentId = prompt("Enter Student ID (e.g. TEIT002):");
  const name = prompt("Enter Student Name:");
  const className = prompt("Enter Class (e.g. TE IT):");

  if (!studentId || !name || !className) {
    alert("All fields are required ❌");
    return;
  }

  alert("Registering face for " + name);

  const payload = {
    studentId,
    name,
    className,
    faceDescriptors: registeredDescriptors
  };

  const response = await fetch("http://127.0.0.1:5000/api/register-face", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  const result = await response.json();
  alert(result.message);
}
  // ---------- FLOW CONTROL ----------
  async function init() {
    await startCamera();

    video.addEventListener("playing", async () => {
      await loadModels();
      startDetection();
      captureBtn.disabled = false;
      statusText.innerText = "System ready. Capture face samples.";
    });
  }

  init();
});