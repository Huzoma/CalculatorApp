let equalPressed = 0;
let buttonInput = document.querySelectorAll('.button');
let input = document.getElementById('input');
let equal = document.getElementById('equals');
let clear =  document.getElementById('clear');
let erase = document.getElementById('erase');
let historyContent = document.getElementById
('historyContent');

window.onload = () => {
    input.value = '';
}

buttonInput.forEach((buttonClass) => {
    buttonClass.addEventListener("click", (event) => {
        if(equalPressed === 1){
            equalPressed = 0;
        }
        let value = event.target.dataset.number;

        if (value === "C") {
            input.value = "";
            return;
        }

        if (value === "x") {
            input.value = input.value.slice(0, -1);
        }
        else {
            input.value += value;
        }
    })
});

equal.addEventListener("click", () => {
    equalPressed = 1;
    let inputValue = input.value;

    try {
        let expression = inputValue

    }
});

function addEventListener(expression, result) {
    let divItem = document.createElement('div');
    let spanItem = document.createElement('span');
    let button = document.createElement('button');

    divItem.className = "historyItem";
    divItem.style
}