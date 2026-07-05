/* ==========================================================
   NEO BRUTALIST CALCULATOR
   Version : 2.0
   Author  : Muhammad Khalifa
==========================================================*/

/* ==========================================================
   SELECT DOM ELEMENTS
========================================================== */

const display = document.getElementById("display");

const themeToggle = document.getElementById("themeToggle");

const copyButton = document.getElementById("copyButton");

const copyMessage = document.getElementById("copyMessage");

const clearHistoryButton = document.getElementById("clearHistory");

const historyList = document.getElementById("historyList");

/* ==========================================================
   BUTTON COLLECTIONS
========================================================== */

const scientificButtons = document.querySelectorAll(".scientific-buttons button");

const memoryButtons = document.querySelectorAll(".memory-buttons button");

const calculatorButtons = document.querySelectorAll(".buttons button");

/* ==========================================================
   CALCULATOR VARIABLES
========================================================== */

let currentInput = "";

let history = [];

let memory = 0;

/* ==========================================================
   LOCAL STORAGE KEYS
========================================================== */

const STORAGE = {

    HISTORY : "calculatorHistory",

    MEMORY : "calculatorMemory",

    THEME : "calculatorTheme"

};

/* ==========================================================
   OPERATORS
========================================================== */

const operators = [

    "+",

    "−",

    "×",

    "÷",

    "%"

];

/* ==========================================================
   INITIALIZATION
========================================================== */

window.addEventListener("DOMContentLoaded", initializeCalculator);
/* ==========================================================
   INITIALIZE CALCULATOR
========================================================== */

function initializeCalculator() {

    // Load saved data
    loadTheme();
    loadHistory();
    loadMemory();

    // Set initial display
    updateDisplay();

    // Attach all button events
    attachButtonEvents();

    // Attach keyboard support
    attachKeyboardEvents();

    // Update history UI
    renderHistory();

}

/* ==========================================================
   LOAD THEME
========================================================== */

function loadTheme() {

    const savedTheme = localStorage.getItem(STORAGE.THEME);

    if (savedTheme === "dark") {

        document.body.classList.add("dark");
        themeToggle.textContent = "☀️";

    } else {

        document.body.classList.remove("dark");
        themeToggle.textContent = "🌙";

    }

}

/* ==========================================================
   LOAD HISTORY
========================================================== */

/* ==========================================================
   LOAD HISTORY
========================================================== */

function loadHistory(){

    const savedHistory = localStorage.getItem(STORAGE.HISTORY);

    if(savedHistory){

        try{

            history = JSON.parse(savedHistory);

            if(!Array.isArray(history)){

                history = [];

            }

        }

        catch{

            history = [];

        }

    }

}

/* ==========================================================
   LOAD MEMORY
========================================================== */

function loadMemory() {

    const savedMemory = localStorage.getItem(STORAGE.MEMORY);

    if (savedMemory !== null) {

        memory = Number(savedMemory);

    }

}

/* ==========================================================
   ATTACH BUTTON EVENTS
========================================================== */

function attachButtonEvents() {

    // Scientific Buttons
    scientificButtons.forEach(button => {

        button.addEventListener("click", (event) => {

    createRipple(event);

    handleCalculator(button.textContent);

});

    });

    // Memory Buttons
    memoryButtons.forEach(button => {

        button.addEventListener("click", (event) => {

    createRipple(event);

    handleCalculator(button.textContent);

});

    });

    // Calculator Buttons
    calculatorButtons.forEach(button => {

       button.addEventListener("click", (event) => {

    createRipple(event);

    handleCalculator(button.textContent);

});

    });

    // Theme Button
    themeToggle.addEventListener("click", toggleTheme);

    // Copy Button
    copyButton.addEventListener("click", copyResult);

    // Clear History Button
    clearHistoryButton.addEventListener("click", clearHistory);

}

/* ==========================================================
   KEYBOARD SUPPORT
========================================================== */

function attachKeyboardEvents() {

    document.addEventListener("keydown", handleKeyboard);

}
/* ==========================================================
   BUTTON EVENTS
========================================================== */

function handleCalculator(value){

    switch(value){

        case "C":

            clearDisplay();
            break;

        case "⌫":

            deleteLastCharacter();
            break;

        case "=":

            calculateResult();
            break;

        default:

            appendValue(value);

    }

}

/* ==========================================================
   SCIENTIFIC BUTTON EVENTS
========================================================== */

/* ==========================================================
   SCIENTIFIC FUNCTIONS
========================================================== */

function handleScientific(value){

    if(currentInput === ""){

        return;

    }

    try{

        let number = evaluateExpression(
            normalizeExpression(currentInput)
        );

        switch(value){

            case "√":

                if(number < 0){

                    display.value = "Invalid Input";
                    currentInput = "";
                    return;

                }

                currentExpression = `√(${number})`;

                currentInput = Math.sqrt(number).toString();

                break;

            case "x²":

                currentExpression = `${number}²`;

                currentInput = Math.pow(number,2).toString();

                break;

            case "1/x":

                if(number === 0){

                    display.value = "Cannot divide by 0";
                    currentInput = "";
                    return;

                }

                currentExpression = `1/(${number})`;

                currentInput = (1 / number).toString();

                break;

            case "±":

                currentInput = (-number).toString();

                break;

        }

        updateDisplay();

        saveHistory(currentExpression || value, currentInput);

    }

    catch{

        display.value = "Error";

        currentInput = "";

    }

}
/* ==========================================================
   EVALUATE EXPRESSION
========================================================== */

function evaluateExpression(expression){

    const validPattern = /^[0-9+\-*/%.() ]+$/;

    if(!validPattern.test(expression)){

        throw new Error("Invalid Expression");

    }

    const result = Function('"use strict"; return (' + expression + ')')();

    if(!isFinite(result)){

        throw new Error("Math Error");

    }

    return Number(result);

}

/* ==========================================================
   MEMORY BUTTON EVENTS
========================================================== */

function handleMemory(value){

    // Will be implemented in Part 7

    console.log("Memory:", value);

}
/* ==========================================================
   CALCULATOR LOGIC
========================================================== */

/* ---------- Append Number / Operator ---------- */

function appendValue(value){

    // Replace initial 0
    if(currentInput === "" && value === "0"){

        currentInput = "0";
        updateDisplay();
        return;

    }

    // Prevent starting with operator
    // Allow starting with negative sign
if (currentInput === "") {

    if (value === "−") {

        currentInput = "−";
        updateDisplay();
        return;

    }

    if (operators.includes(value)) {

        return;

    }

}

    // Prevent two operators together
  const lastCharacter = currentInput.slice(-1);

if(isOperator(value) && isOperator(lastCharacter)){

    return;

}

    // Prevent multiple decimal points
    if(value === "."){

        const parts = currentInput.split(/[+\−×÷%]/);

        const lastNumber = parts[parts.length-1];

        if(lastNumber.includes(".")){

            return;

        }

    }

    currentInput += value;

    updateDisplay();

}

/* ==========================================================
   CLEAR DISPLAY
========================================================== */

function clearDisplay(){

    currentInput = "";

    updateDisplay();

}

/* ==========================================================
   DELETE LAST CHARACTER
========================================================== */

/* ==========================================================
   DELETE LAST CHARACTER
========================================================== */

function deleteLastCharacter(){

    if(currentInput.length === 0){

        return;

    }

    currentInput = currentInput.slice(0,-1);

    updateDisplay();

}

/* ==========================================================
   UPDATE DISPLAY
========================================================== */

function updateDisplay(){

    if(currentInput === ""){

        display.value = "0";

    }

    else{

        display.value = currentInput;

    }

    animateDisplay();

}

/* ==========================================================
   DISPLAY ANIMATION
========================================================== */

function animateDisplay(){

    display.classList.remove("display-pop");

    void display.offsetWidth;

    display.classList.add("display-pop");

}
/* ==========================================================
   RIPPLE EFFECT
========================================================== */

function createRipple(event){

    const button = event.currentTarget;

    const ripple = document.createElement("span");

    const diameter = Math.max(button.clientWidth, button.clientHeight);

    const radius = diameter / 2;

    ripple.style.width = `${diameter}px`;

    ripple.style.height = `${diameter}px`;

    ripple.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;

    ripple.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;

    ripple.classList.add("ripple");

    const oldRipple = button.querySelector(".ripple");

    if(oldRipple){

        oldRipple.remove();

    }

    button.appendChild(ripple);

}
/* ==========================================================
   CALCULATE RESULT
========================================================== */
function calculateResult(){

    if(currentInput === ""){

        return;

    }

    try{

        // Convert display operators to JavaScript operators
        const expression = normalizeExpression(currentInput);

        // Evaluate expression
        const result = evaluateExpression(expression);

        // Round result
        const finalResult = roundResult(result);

        // Save history
        currentExpression = currentInput;

        currentInput = finalResult.toString();

        updateDisplay();

        saveHistory(currentExpression, currentInput);

    }

    catch{

        display.value = "Error";

        currentInput = "";

    }

}

/* ==========================================================
   KEYBOARD EVENTS
========================================================== */

function handleKeyboard(event){
console.log("Keyboard Event:", event.key);
    const key = event.key;

    // Prevent browser default actions
    if([
        "0","1","2","3","4","5","6","7","8","9",
        "+","-","*","/","%",".",
        "Enter","Backspace","Delete","Escape"
    ].includes(key)){

        event.preventDefault();

    }

    /* ==========================
       NUMBERS
    ========================== */

    if(key >= "0" && key <= "9"){

        appendValue(key);

        return;

    }

    /* ==========================
       DECIMAL
    ========================== */

    if(key === "."){

        appendValue(".");

        return;

    }

    /* ==========================
       OPERATORS
    ========================== */

    switch(key){

        case "+":
            appendValue("+");
            return;

        case "-":
            appendValue("−");
            return;

        case "*":
            appendValue("×");
            return;

        case "/":
            appendValue("÷");
            return;

        case "%":
            appendValue("%");
            return;

    }

    /* ==========================
       CALCULATE
    ========================== */

    if(key === "Enter"){

        calculateResult();

        return;

    }

    /* ==========================
       DELETE LAST CHARACTER
    ========================== */

    if(key === "Backspace"){

        deleteLastCharacter();

        return;

    }

    /* ==========================
       CLEAR
    ========================== */

    if(key === "Delete" || key === "Escape"){

        clearDisplay();

        return;

    }

}
/* ==========================================================
   TEMPORARY THEME FUNCTION
========================================================== */

/* ==========================================================
   THEME TOGGLE
========================================================== */

function toggleTheme(){

    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    if(isDark){

        themeToggle.textContent = "☀️";

        saveTheme();

    }

    else{

        themeToggle.textContent = "🌙";

        saveTheme();

    }
    /* ==========================================================
   SAVE THEME
========================================================== */

function saveTheme(){

    const theme = document.body.classList.contains("dark")
        ? "dark"
        : "light";

    localStorage.setItem(STORAGE.THEME,theme);

}

}
/* ==========================================================
   SAVE HISTORY TO LOCAL STORAGE
========================================================== */

function persistHistory(){

    persistHistory();

}
/* ==========================================================
   LOAD THEME
========================================================== */

function loadTheme(){

    const savedTheme = localStorage.getItem(STORAGE.THEME);

    if(savedTheme === "dark"){

        document.body.classList.add("dark");

        themeToggle.textContent = "☀️";

    }

    else{

        document.body.classList.remove("dark");

        themeToggle.textContent = "🌙";

    }

}
/* ==========================================================
   TEMPORARY COPY FUNCTION
========================================================== */

/* ==========================================================
   COPY RESULT
========================================================== */

function copyResult(){

    if(currentInput === ""){

        showCopyMessage("Nothing to copy!");

        return;

    }

    navigator.clipboard.writeText(currentInput)

    .then(()=>{

        showCopyMessage("Copied!");

    })

    .catch(()=>{

        showCopyMessage("Copy failed!");

    });

}
/* ==========================================================
   COPY MESSAGE
========================================================== */

function showCopyMessage(message){

    copyMessage.textContent = message;

    setTimeout(()=>{

        copyMessage.textContent = "";

    },2000);

}
/* ==========================================================
   TEMPORARY HISTORY FUNCTION
========================================================== */
/* ==========================================================
   CLEAR HISTORY
========================================================== */

function clearHistory(){

    history = [];

    localStorage.setItem(STORAGE.HISTORY, JSON.stringify(history));

    renderHistory();

}
/* ==========================================================
   SAVE HISTORY
========================================================== */

function saveHistory(expression, result){

    const item = `${expression} = ${result}`;

    history.push(item);

    // Keep only latest 50 calculations
    if(history.length > 50){

        history.shift();

    }

    localStorage.setItem(
        STORAGE.HISTORY,
        JSON.stringify(history)
    );

    renderHistory();

}
/* ==========================================================
   TEMPORARY RENDER HISTORY
========================================================== */
/* ==========================================================
   RENDER HISTORY
========================================================== */

function renderHistory(){

    historyList.innerHTML = "";

    if(history.length === 0){
        return;
    }

    history.forEach(item => {

       const li = document.createElement("li");

li.classList.add("history-item");

li.textContent = item;

historyList.prepend(li);

    });

}

/* ==========================================================
   SCIENTIFIC FUNCTIONS
========================================================== */

function handleScientific(value){

    if(currentInput === ""){

        return;

    }

    let number = Number(currentInput);

    switch(value){

        /* ==========================
           SQUARE ROOT
        ========================== */

        case "√":

            if(number < 0){

                display.value = "Invalid Input";

                currentInput = "";

                return;

            }

            currentExpression = `√(${number})`;

            currentInput = Math.sqrt(number).toString();

            break;

        /* ==========================
           SQUARE
        ========================== */

        case "x²":

            currentExpression = `${number}²`;

            currentInput = Math.pow(number,2).toString();

            break;

        /* ==========================
           RECIPROCAL
        ========================== */

        case "1/x":

            if(number === 0){

                display.value = "Cannot divide by 0";

                currentInput = "";

                return;

            }

            currentExpression = `1/(${number})`;

            currentInput = (1/number).toString();

            break;

        /* ==========================
           PLUS / MINUS
        ========================== */

        case "±":

            number = -number;

            currentInput = number.toString();

            break;

    }

    updateDisplay();
    

}
/* ==========================================================
   MEMORY FUNCTIONS
========================================================== */

function handleMemory(value){

    switch(value){

        /* ==========================
           MEMORY CLEAR
        ========================== */

        case "MC":

            memory = 0;

            localStorage.setItem(STORAGE.MEMORY, memory);

            console.log("Memory Cleared");

            break;

        /* ==========================
           MEMORY RECALL
        ========================== */

        case "MR":

            currentInput = memory.toString();

            updateDisplay();

            console.log("Memory Recalled:", memory);

            break;

        /* ==========================
           MEMORY PLUS
        ========================== */

        case "M+":

            if(currentInput === "") return;

            try{

                const valueToAdd = evaluateExpression(currentInput);

                memory += valueToAdd;

                localStorage.setItem(STORAGE.MEMORY, memory);

                console.log("Memory:", memory);

            }

            catch{

                display.value = "Error";

            }

            break;

        /* ==========================
           MEMORY MINUS
        ========================== */

        case "M-":

            if(currentInput === "") return;

            try{

                const valueToSubtract = evaluateExpression(currentInput);

                memory -= valueToSubtract;

                localStorage.setItem(STORAGE.MEMORY, memory);

                console.log("Memory:", memory);

            }

            catch{

                display.value = "Error";

            }

            break;

    }

}
/* ==========================================================
   SAVE MEMORY
========================================================== */

function saveMemory(){

    localStorage.setItem(STORAGE.MEMORY, memory);

}
/* ==========================================================
   UTILITY FUNCTIONS
========================================================== */

/* ---------- Check if value is an operator ---------- */

function isOperator(value){

    return operators.includes(value);

}

/* ---------- Convert display expression to JS ---------- */

function normalizeExpression(expression){

    return expression
        .replace(/×/g,"*")
        .replace(/÷/g,"/")
        .replace(/−/g,"-");

}

/* ---------- Round long decimal numbers ---------- */

function roundResult(value){

    return Number(parseFloat(value).toFixed(10));

}