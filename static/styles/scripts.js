let simulationSteps = [];
let currentStep = 0;
let isPlaying = false;
let intervalId;
const logoUmrah = document.getElementById("logoUmrah");
const menu = document.getElementById("menu");

logoUmrah.addEventListener("click", function () {
  menu.classList.toggle("show");
});

document.addEventListener("click", function (event) {
  if (!menu.contains(event.target) && !logoUmrah.contains(event.target)) {
    menu.classList.remove("show");
  }
});

async function processInput(event) {
  event.preventDefault();

  const inputText = document.getElementById("input_text").value;

  if (
    !inputText ||
    isNaN(inputText) ||
    Number(inputText) < 0 ||
    !Number.isInteger(Number(inputText))
  ) {
    document.getElementById("hasil").innerText =
      "Input harus berupa angka desimal non-negatif!";
    return;
  }

  const response = await fetch("/process_text", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ input_text: inputText }),
  });
  const data = await response.json();

  simulationSteps = data.steps;
  currentStep = 0;
  isPlaying = false;

  const tapeDiv = document.getElementById("tape");
  const tapeLength = 1000;
  const middleIndex = Math.floor(tapeLength / 2);
  tapeDiv.innerHTML = "";
  for (let i = 0; i < tapeLength; i++) {
    const cellDiv = document.createElement("div");
    cellDiv.className = "cell";
    cellDiv.textContent = "_";
    if (i === middleIndex) {
      cellDiv.classList.add("head");
    }
    tapeDiv.appendChild(cellDiv);
  }

  const headCell = tapeDiv.getElementsByClassName("head")[0];
  headCell.scrollIntoView({
    behavior: "smooth",
    block: "nearest",
    inline: "center",
  });

  document.getElementById("hasil").innerText =
    "Inputan dimuat ke pita! Gunakan Play atau Step untuk melanjutkan.";

  document.querySelectorAll(".state").forEach((stateDiv) => {
    stateDiv.classList.remove("active");
  });
  document.getElementById("state_q0").classList.add("active");
}

function visualizeStep(stepData) {
  const tapeDiv = document.getElementById("tape");
  const tapeCells = tapeDiv.getElementsByClassName("cell");

  for (let i = 0; i < tapeCells.length; i++) {
    if (i === stepData.head_position) {
      tapeCells[i].classList.add("head");
    } else {
      tapeCells[i].classList.remove("head");
    }
    tapeCells[i].textContent = stepData.tape[i] || "_";
  }

  const headCell = tapeCells[stepData.head_position];
  headCell.scrollIntoView({
    behavior: "smooth",
    block: "nearest",
    inline: "center",
  });

  document.getElementById("step_count").textContent = currentStep + 1;
  document.getElementById("current_state").textContent = stepData.state;

  document.getElementById("current_action").textContent = stepData.action;

  document.querySelectorAll(".state").forEach((stateDiv) => {
    stateDiv.classList.remove("active");
  });
  const activeStateDiv = document.getElementById(`state_${stepData.state}`);
  if (activeStateDiv) {
    activeStateDiv.classList.add("active");
  }
}

function playSimulation() {
  if (isPlaying || simulationSteps.length === 0) return;
  isPlaying = true;

  const animateStep = () => {
    if (!isPlaying || currentStep >= simulationSteps.length) {
      isPlaying = false;
      clearTimeout(intervalId);

      if (currentStep >= simulationSteps.length) {
        const finalTape = simulationSteps[currentStep - 1].tape
          .filter((cell) => cell !== "_")
          .join("");
        document.getElementById("hasil").innerText = `
                        Simulasi selesai! Hasil Biner: ${finalTape}
                    `;
      }
      return;
    }

    visualizeStep(simulationSteps[currentStep]);
    currentStep++;
    updateProgress();

    const speed = document.getElementById("speed").value;
    intervalId = setTimeout(animateStep, 1000 / speed);
  };

  animateStep();
}

function updateProgress() {
  document.getElementById("progress_bar").value =
    (currentStep / simulationSteps.length) * 100;
}

function nextStep() {
  if (currentStep < simulationSteps.length) {
    visualizeStep(simulationSteps[currentStep]);
    currentStep++;
    updateProgress();
  } else {
    const finalTape = simulationSteps[currentStep - 1].tape
      .filter((cell) => cell !== "_")
      .join("");
    document.getElementById("hasil").innerText = `
                        Simulasi selesai! Hasil Biner: ${finalTape}
                    `;
  }
}

function pauseSimulation() {
  isPlaying = false;
  clearTimeout(intervalId);
}

function resetSimulation() {
  currentStep = 0;
  isPlaying = false;
  clearTimeout(intervalId);

  simulationSteps = [];
  document.getElementById("hasil").innerHTML =
    "Data simulasi telah direset. Muat ulang input untuk memulai.";

  const tapeDiv = document.getElementById("tape");
  tapeDiv.innerHTML = '<div class="cell">_</div>'.repeat(50);

  document.querySelectorAll(".state").forEach((stateDiv) => {
    stateDiv.classList.remove("active");
  });
  document.getElementById("state_q0").classList.add("active");

  document.getElementById("progress_bar").value = 0;
  document.getElementById("current_state").textContent = "q0";
  document.getElementById("step_count").textContent = "0";
}

document
  .getElementById("play_button")
  .addEventListener("click", playSimulation);
document.getElementById("pause_button").addEventListener("click", () => {
  isPlaying = false;
  clearTimeout(intervalId);
});
document.getElementById("step_button").addEventListener("click", nextStep);
document
  .getElementById("reset_button")
  .addEventListener("click", resetSimulation);
