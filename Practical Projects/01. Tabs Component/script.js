// 1. Select the main container and all button / content elements
const tabsContainer = document.querySelector(".container");
const tabs = document.querySelectorAll(".tab-btn");
const allContent = document.querySelectorAll(".content");

// 2. Event Delegation: Listen to clicks on the parent container
tabsContainer.addEventListener("click", (e) => {
    // Read the data-id attribute of whatever was clicked
    const id = e.target.dataset.id;

    // Only execute if a tab button with a data-id was clicked
    if (id) {
        // Step A: Remove active class from all buttons
        tabs.forEach((btn) => {
            btn.classList.remove("active");
        });

        // Step B: Add active class to the clicked button
        e.target.classList.add("active");

        // Step C: Hide all content panels
        allContent.forEach((content) => {
            content.classList.remove("active");
        });

        // Step D: Show the target content panel matching the id
        const targetContent = document.getElementById(id);
        if (targetContent) {
            targetContent.classList.add("active");
        }
    }
});