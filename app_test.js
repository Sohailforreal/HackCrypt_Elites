document.addEventListener("DOMContentLoaded", () => {
  const video = document.getElementById("video");
  const canvas = document.getElementById("overlay");
  const statusText = document.getElementById("status");
  const countText = document.getElementById("count");

  const MAX_SAMPLES = 5;
  let registeredDescriptors = [];
  let detectionRunning = false;
  let lastCaptureTime = 0;
  const CAPTURE_COOLDOWN = 1200; // ms

  // ================= CAMERA =================
  async function startCamera() {
    statusText.innerText = "Starting camera...";
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    video.srcObject = stream;
  }

  // ================= LOAD MODELS =================
  async function loadModels() {
    statusText.innerText = "Loading face models...";
    await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
    await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
    await faceapi.nets.faceRecognitionNet.loadFromUri("/models");
    statusText.innerText = "Models loaded. Look at the camera 👀";
  }

  // ================= AUTO DETECTION + CAPTURE =================
  function startDetection() {
    if (detectionRunning) return;
    detectionRunning = true;

    canvas.width = video.offsetWidth;
    canvas.height = video.offsetHeight;
    const ctx = canvas.getContext("2d");

    setInterval(async () => {
      if (registeredDescriptors.length >= MAX_SAMPLES) return;

      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptors();

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (detections.length === 0) {
        statusText.innerText = "No face detected ❌";
        return;
      }

      if (detections.length > 1) {
        statusText.innerText = "Multiple faces detected ❌";
        return;
      }

      // ONE FACE FOUND
      faceapi.draw.drawDetections(canvas, detections);
      statusText.innerText = "Face detected ✅ Hold still...";

      const now = Date.now();
      if (now - lastCaptureTime < CAPTURE_COOLDOWN) return;

      // CAPTURE FACE SAMPLE
      registeredDescriptors.push(
        Array.from(detections[0].descriptor)
      );
      lastCaptureTime = now;

      countText.innerText = `Captured: ${registeredDescriptors.length} / ${MAX_SAMPLES}`;
      statusText.innerText = "Face sample captured ✅";

      // SAVE AFTER 5 SAMPLES
      if (registeredDescriptors.length === MAX_SAMPLES) {
        statusText.innerText = "Saving face data...";
        await saveFaceToDB();
      }

    }, 600);
  }

  // ================= SAVE TO DB =================
  async function saveFaceToDB() {
    const studentId = prompt("Enter Student ID (e.g. TEIT003):");
    const name = prompt("Enter Student Name:");
    const className = prompt("Enter Class (e.g. TE IT):");

    if (!studentId || !name || !className) {
      alert("All fields are required ❌");
      return;
    }

    const payload = {
      studentId,
      name,
      className,
      faceDescriptors: registeredDescriptors
    };

    const response = await fetch(
      "http://127.0.0.1:5000/api/register-face",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }
    );

    const result = await response.json();
    alert(result.message);

    // RESET FOR NEXT STUDENT
    registeredDescriptors = [];
    countText.innerText = "Captured: 0 / 5";
    statusText.innerText = "Ready for next student 👤";
  }

  // ================= INIT =================
  async function init() {
    await startCamera();

    video.addEventListener("playing", async () => {
      await loadModels();
      startDetection();
    });
  }

  init();
});