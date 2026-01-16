const video = document.getElementById("video");
const resultText = document.getElementById("result");

const urlParams = new URLSearchParams(window.location.search);
const studentId = urlParams.get("studentId");

let storedDescriptors = [];

async function loadModels() {
  await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
  await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
  await faceapi.nets.faceRecognitionNet.loadFromUri("/models");
}

async function fetchStudentData() {
  const res = await fetch(
    `http://127.0.0.1:5000/api/student/${studentId}`
  );
  const data = await res.json();
  storedDescriptors = data.faceDescriptors.map(d => new Float32Array(d));
}

async function startCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  video.srcObject = stream;
}


function verifyFace(liveDescriptor) {
  let matchCount = 0;

  for (let stored of storedDescriptors) {
    const distance = faceapi.euclideanDistance(liveDescriptor, stored);

    if (distance < 0.45) {
      matchCount++;
    }
  }

  // At least 3 matches required
  return matchCount >= 3;
}


async function startVerification() {
  const detection = await faceapi
    .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!detection) {
    resultText.innerText = "No face detected ❌";
    return;
  }

  const match = verifyFace(detection.descriptor);

  if (match) {
    resultText.innerText = "Attendance Marked ✅";
    resultText.style.color = "lime";
  } else {
    resultText.innerText = "Face Not Recognized ❌";
    resultText.style.color = "red";
  }
}

async function init() {
  await loadModels();
  await fetchStudentData();
  await startCamera();

  video.addEventListener("playing", () => {
    setInterval(startVerification, 2000);
  });
}

init();