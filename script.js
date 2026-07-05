/* ==========================================================
   NEO BRUTALIST CALCULATOR
   Version : 3.0
   Author  : Muhammad Khalifa
========================================================== */

/* ==========================================================
   DOM ELEMENTS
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

const calculatorButtons =
    document.querySelectorAll(".buttons button");

const scientificButtons =
    document.querySelectorAll(".scientific-buttons button");

const memoryButtons =
    document.querySelectorAll(".memory-buttons button");

/* ==========================================================
   VARIABLES
========================================================== */

let currentInput = "";

let currentExpression = "";

let history = [];

let memory = 0;

/* ==========================================================
   LOCAL STORAGE KEYS
========================================================== */

const STORAGE = {

    HISTORY: "calculatorHistory",

    MEMORY: "calculatorMemory",

    THEME: "calculatorTheme"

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

function initializeCalculator(){

    loadTheme();

    loadHistory();

    loadMemory();

    updateDisplay();

    renderHistory();

    attachButtonEvents();

    attachKeyboardEvents();

}

/* ==========================================================
   BUTTON EVENTS
========================================================== */

function attachButtonEvents(){

    calculatorButtons.forEach(button=>{

        button.addEventListener("click",()=>{

            handleCalculator(button.textContent);

        });

    });

    scientificButtons.forEach(button=>{

        button.addEventListener("click",()=>{

            handleScientific(button.textContent);

        });

    });

    memoryButtons.forEach(button=>{

        button.addEventListener("click",()=>{

            handleMemory(button.textContent);

        });

    });

    themeToggle.addEventListener("click",toggleTheme);

    copyButton.addEventListener("click",copyResult);

    clearHistoryButton.addEventListener("click",clearHistory);

}

/* ==========================================================
   KEYBOARD EVENTS
========================================================== */

function attachKeyboardEvents(){

    document.addEventListener("keydown",handleKeyboard);

}
/* ==========================================================
   CALCULATOR BUTTON HANDLER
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
   APPEND VALUE
========================================================== */

function appendValue(value){

    // Prevent starting with an operator (except negative sign)
    if(currentInput === ""){

        if(value === "−"){

            currentInput = "−";
            updateDisplay();
            return;

        }

        if(operators.includes(value)){

            return;

        }

    }

    // Prevent two operators together
    const lastChar = currentInput.slice(-1);

    if(isOperator(lastChar) && isOperator(value)){

        return;

    }

    // Prevent multiple decimal points in one number
    if(value === "."){

        const numbers = currentInput.split(/[+\−×÷%]/);

        const lastNumber = numbers[numbers.length - 1];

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

function deleteLastCharacter(){

    currentInput = currentInput.slice(0,-1);

    updateDisplay();

}

/* ==========================================================
   UPDATE DISPLAY
========================================================== */

/* ==========================================================
   UPDATE DISPLAY
========================================================== */

function updateDisplay() {

    display.value = currentInput || "0";

    display.scrollLeft = display.scrollWidth;

}
/* ==========================================================
   DISPLAY EVENTS
========================================================== */

display.addEventListener("click", () => {

    display.select();

});
/* ==========================================================
   CALCULATE RESULT
========================================================== */

function calculateResult(){

    if(currentInput === ""){

        return;

    }

    try{

        const expression = normalizeExpression(currentInput);

        const result = evaluateExpression(expression);

        currentExpression = currentInput;

        currentInput = roundResult(result).toString();

        updateDisplay();

        saveHistory(currentExpression,currentInput);

    }

    catch{

        display.value = "Error";

setTimeout(() => {

    currentInput = "";

    updateDisplay();

}, 1000);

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

    const result = Function('"use strict";return (' + expression + ')')();

    if(!isFinite(result)){

        throw new Error("Math Error");

    }

    return result;

}
/* ==========================================================
   UTILITY FUNCTIONS
========================================================== */

function isOperator(value){

    return operators.includes(value);

}

function normalizeExpression(expression){

    return expression
        .replace(/×/g,"*")
        .replace(/÷/g,"/")
        .replace(/−/g,"-");

}

function roundResult(value){

    return Number(parseFloat(value).toFixed(10));

}
/* ==========================================================
   HISTORY FUNCTIONS
========================================================== */

/* ==========================================================
   LOAD HISTORY
========================================================== */

function loadHistory() {

    const savedHistory = localStorage.getItem(STORAGE.HISTORY);

    if (!savedHistory) {

        history = [];

        return;

    }

    try {

        history = JSON.parse(savedHistory);

        if (!Array.isArray(history)) {

            history = [];

        }

    }

    catch {

        history = [];

    }

}

/* ==========================================================
   SAVE HISTORY
========================================================== */

function saveHistory(expression, result) {

    const item = `${expression} = ${result}`;

    // Prevent duplicate consecutive entries
    if (history.length > 0 && history[history.length - 1] === item) {

        return;

    }

    history.push(item);

    // Keep only latest 20 calculations
    if (history.length > 20) {

        history.shift();

    }

    localStorage.setItem(
        STORAGE.HISTORY,
        JSON.stringify(history)
    );

    renderHistory();

}

/* ==========================================================
   RENDER HISTORY
========================================================== */

function renderHistory() {

    if (!historyList) return;

    historyList.innerHTML = "";

    history.forEach(item => {

        const li = document.createElement("li");

        li.textContent = item;
        li.textContent = item;

        li.style.cursor = "pointer";

        li.title = "Click to reuse result";

        li.addEventListener("click", () => {

            const result = item.split("=")[1].trim();

            currentInput = result;

            updateDisplay();

        });

        historyList.prepend(li);

    });

}

/* ==========================================================
   CLEAR HISTORY
========================================================== */

function clearHistory() {

    const confirmed = confirm(
        "Are you sure you want to clear history?"
    );

    if (!confirmed) {

        return;

    }

    history = [];

    localStorage.removeItem(STORAGE.HISTORY);

    renderHistory();

}

/* ==========================================================
   MEMORY FUNCTIONS
========================================================== */

function loadMemory() {

    const savedMemory = localStorage.getItem(STORAGE.MEMORY);

    if (savedMemory !== null) {

        memory = Number(savedMemory);

    }

}

function saveMemory() {

    localStorage.setItem(STORAGE.MEMORY, memory);

}

/* ==========================================================
   MEMORY FUNCTIONS
========================================================== */

function handleMemory(value) {

    switch (value) {

        case "MC":

            memory = 0;
            saveMemory();
            break;

        case "MR":

            currentInput = memory.toString();
            updateDisplay();
            break;

        case "M+":

            if (currentInput === "") return;

            try {

                memory += evaluateExpression(
                    normalizeExpression(currentInput)
                );

                saveMemory();

            }

            catch {

                display.value = "Error";

            }

            break;

        case "M-":

            if (currentInput === "") return;

            try {

                memory -= evaluateExpression(
                    normalizeExpression(currentInput)
                );

                saveMemory();

            }

            catch {

                display.value = "Error";

            }

            break;

    }

}

/* ==========================================================
   THEME FUNCTIONS
========================================================== */

function loadTheme() {

    const theme = localStorage.getItem(STORAGE.THEME);

    if (theme === "dark") {

        document.body.classList.add("dark");

        themeToggle.textContent = "☀️";

    }

}

function toggleTheme() {

    document.body.classList.toggle("dark");

    const darkMode = document.body.classList.contains("dark");

    themeToggle.textContent = darkMode ? "☀️" : "🌙";

    localStorage.setItem(
        STORAGE.THEME,
        darkMode ? "dark" : "light"
    );

}

/* ==========================================================
   COPY FUNCTION
========================================================== */

function copyResult() {

    if (currentInput === "") {

        return;

    }

    navigator.clipboard.writeText(currentInput)
        .then(() => {

            if (copyMessage) {

                copyMessage.textContent = "✅ Copied!";

                setTimeout(() => {

                    copyMessage.textContent = "";

                }, 2000);

            }

        });

}

/* ==========================================================
   KEYBOARD
========================================================== */

/* ==========================================================
   KEYBOARD SUPPORT
========================================================== */

function handleKeyboard(event) {

    const key = event.key;

    // Numbers
    if (key >= "0" && key <= "9") {

        appendValue(key);
        return;

    }

    // Decimal
    if (key === ".") {

        appendValue(".");
        return;

    }

    // Operators
    switch (key) {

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
            event.preventDefault();
            appendValue("÷");
            return;

        case "%":
            appendValue("%");
            return;

    }

    // Calculate
    if (key === "Enter") {

        event.preventDefault();
        calculateResult();
        return;

    }

    // Backspace
    if (key === "Backspace") {

        deleteLastCharacter();
        return;

    }

    // Clear
    if (key === "Escape" || key === "Delete") {

        clearDisplay();
        return;

    }

}

/* ==========================================================
   SCIENTIFIC PLACEHOLDER
========================================================== */

/* ==========================================================
   SCIENTIFIC CALCULATOR
========================================================== */

function handleScientific(value) {

    if (currentInput === "") {

        return;

    }

    try {

        const number = evaluateExpression(
            normalizeExpression(currentInput)
        );

        switch (value) {

            /* ==========================
               SQUARE ROOT
            ========================== */

            case "√":

                if (number < 0) {

                    throw new Error("Invalid Input");

                }

                currentExpression = `√(${number})`;

                currentInput = Math.sqrt(number).toString();

                break;

            /* ==========================
               SQUARE
            ========================== */

            case "x²":

                currentExpression = `${number}²`;

                currentInput = Math.pow(number, 2).toString();

                break;

            /* ==========================
               RECIPROCAL
            ========================== */

            case "1/x":

                if (number === 0) {

                    throw new Error("Cannot divide by zero");

                }

                currentExpression = `1/(${number})`;

                currentInput = (1 / number).toString();

                break;

            /* ==========================
               PLUS / MINUS
            ========================== */

            case "±":

                currentExpression = `±(${number})`;

                currentInput = (-number).toString();

                break;

            default:
                return;

        }

        updateDisplay();

        saveHistory(currentExpression, currentInput);

    }

    catch (error) {

        display.value = "Error";

        currentInput = "";

    }

}