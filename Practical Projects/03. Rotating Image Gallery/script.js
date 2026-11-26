// DOM Selectors
const imageContainer = document.querySelector(".image-container");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");

// State: Current rotation angle in degrees around the Y-axis
let currentAngle = 0;

// Timer handle to manage auto-play and prevent overlapping intervals
let autoPlayTimer;

// Update the 3D rotation transform style on the container
function updateGallery() {
  // Apply 3D perspective and Y-axis rotation
  imageContainer.style.transform = `perspective(1000px) rotateY(${currentAngle}deg)`;

  // Auto-rotate every 3 seconds
  autoPlayTimer = setTimeout(() => {
    currentAngle -= 45; // 360 / 8 images = 45deg per step
    updateGallery();
  }, 3000);
}

// Next Button Click Event: Rotate gallery to the next image (counter-clockwise)
nextBtn.addEventListener("click", () => {
  currentAngle -= 45;
  clearTimeout(autoPlayTimer); // Clear pending auto-play timer on manual interaction
  updateGallery();
});

// Previous Button Click Event: Rotate gallery to the previous image (clockwise)
prevBtn.addEventListener("click", () => {
  currentAngle += 45;
  clearTimeout(autoPlayTimer); // Clear pending auto-play timer on manual interaction
  updateGallery();
});

// Initialize Gallery on load
updateGallery();
