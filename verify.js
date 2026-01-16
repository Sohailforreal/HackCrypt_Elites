const video = document.getElementById("video");
const resultText = document.getElementById("result");

const urlParams = new URLSearchParams(window.location.search);
const studentId = urlParams.get("studentId");

let studentData = null;
let storedDescriptors = [];
let attendanceMarked = false;
let verificationInterval = null;

// ================= LOAD MODELS =================
async function loadModels() {
  await faceapi.nets.tinyFaceDetector.loadFromUri("/models");
  await faceapi.nets.faceLandmark68Net.loadFromUri("/models");
  await faceapi.nets.faceRecognitionNet.loadFromUri("/models");
}

// ================= FETCH STUDENT =================
async function fetchStudentData() {
  const res = await fetch(
    `http://127.0.0.1:5000/api/student/${studentId}`
  );

  studentData = await res.json();

  storedDescriptors = studentData.faceDescriptors.map(
    d => new Float32Array(d)
  );
}

// ================= CAMERA =================
async function startCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({ video: true });
  video.srcObject = stream;
}

// ================= VERIFY LOGIC =================
function verifyFace(liveDescriptor) {
  let matchCount = 0;

  for (let stored of storedDescriptors) {
    const distance = faceapi.euclideanDistance(liveDescriptor, stored);
    if (distance < 0.45) matchCount++;
  }

  return matchCount >= 3;
}

// ================= MAIN LOOP =================
async function startVerification() {
  if (attendanceMarked) return;

  const detection = await faceapi
    .detectSingleFace(video, new faceapi.TinyFaceDetectorOptions())
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!detection) {
    resultText.innerText = "No face detected ❌";
    resultText.style.color = "white";
    return;
  }

  const match = verifyFace(detection.descriptor);

  if (match) {
    attendanceMarked = true;

    resultText.innerHTML = `
  <div style="text-align:center">
    <h2 style="color:lime">✅ Attendance Marked</h2>
    <p>You may leave the classroom</p>
    <p>Redirecting...</p>
  </div>
`;

// Redirect after 3 seconds
setTimeout(() => {
  window.location.href = "select-student.html";
}, 3000);

    await fetch("http://127.0.0.1:5000/api/mark-attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        studentId: studentData.studentId,
        name: studentData.name,
        className: studentData.className
      })
    });

    clearInterval(verificationInterval);
  } else {
    resultText.innerText = "Face Not Recognized ❌";
    resultText.style.color = "red";
  }
}

// ================= INIT =================
async function init() {
  resultText.innerText = "Loading models...";
  await loadModels();

  resultText.innerText = "Fetching student data...";
  await fetchStudentData();

  resultText.innerText = "Starting camera...";
  await startCamera();

  video.addEventListener("playing", () => {
    verificationInterval = setInterval(startVerification, 2000);
  });
}

init();