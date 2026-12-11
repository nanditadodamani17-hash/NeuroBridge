
/* ============================================================
   NEUROBRIDGE - ANIMATED PICTURE COMMUNICATION BOARD
   Complete version with old animations + new food animations
   ============================================================ */

(() => {
    "use strict";

    // --------------------------------------------------------
    // 1. COMMUNICATION SENTENCES
    // --------------------------------------------------------

    const messages = {
        "I": "I",
        "Want": "I want",
        "Yes": "Yes, please.",
        "No": "No, thank you.",
        "Please": "Please.",
        "Thank you": "Thank you.",
        "Help": "I need help.",
        "More": "I want more.",

        "Water": "I want water.",
        "Milk": "I want milk.",
        "Juice": "I want juice.",
        "Apple": "I want an apple.",
        "Banana": "I want a banana.",
        "Bread": "I want bread.",
        "Rice": "I want rice.",
        "Food": "I want food.",
        "Snack": "I want a snack.",
        "Hungry": "I am hungry.",
        "Thirsty": "I am thirsty.",
        "Dinner": "I want dinner.",
        "dinner": "I want dinner.",
        "Breakfast": "I want breakfast.",
        "Tea": "I want tea.",
        "Coffee": "I want coffee.",
        "IceCream": "I want ice cream.",
        "Chocolate": "I want chocolate.",
        "Sweets": "I want sweets.",
        "Finished eating": "I have finished eating.",

        "Mom": "I want my mom.",
        "Dad": "I want my dad.",
        "Teacher": "I want my teacher.",
        "Friend": "I want my friend.",
        "Doctor": "I need a doctor.",
        "Grandma": "I want my grandma.",
        "Grandpa": "I want my grandpa.",
        "Baby": "I want to see the baby.",

        "Play": "I want to play.",
        "Sleep": "I want to sleep.",
        "Rest": "I need to rest.",
        "Toilet": "I need to use the washroom.",
        "Wash hands": "I want to wash my hands.",
        "Brush teeth": "I want to brush my teeth.",
        "Read": "I want to read.",
        "Draw": "I want to draw.",
        "Music": "I want to listen to music.",
        "Outside": "I want to go outside.",
        "Go home": "I want to go home.",
        "Stop": "Please stop.",
        "Wait": "Please wait.",
        "Break": "I need a break.",
        "Finished": "I have finished."
    };


    // --------------------------------------------------------
    // 2. PICTURE INFORMATION
    // --------------------------------------------------------

    const pictures = {
        "I": { emoji: "🙋", kind: "person", description: "A person waves hello." },
        "Want": { emoji: "👉", kind: "point", description: "A person points to something they want." },
        "Yes": { emoji: "👍", kind: "yes", description: "A happy thumbs-up appears." },
        "No": { emoji: "🙅", kind: "stop", description: "A person gently shows no." },
        "Please": { emoji: "🙏", kind: "person", description: "A kind request." },
        "Thank you": { emoji: "💖", kind: "heart", description: "A heart floats with appreciation." },
        "Help": { emoji: "🆘", kind: "help", description: "A person asks for help." },
        "More": { emoji: "➕", kind: "more", description: "More colourful bubbles appear." },

        "Water": { emoji: "💧", kind: "water", description: "Water pours into a glass." },
        "Milk": { emoji: "🥛", kind: "milk", description: "Fresh milk pours into a glass." },
        "Juice": { emoji: "🧃", kind: "juice", description: "Fresh juice fills a glass." },
        "Apple": { emoji: "🍎", kind: "fruit", description: "A fresh apple bounces." },
        "Banana": { emoji: "🍌", kind: "banana", description: "A banana wiggles happily." },
        "Bread": { emoji: "🍞", kind: "bread", description: "A slice of bread pops up." },
        "Rice": { emoji: "🍚", kind: "rice", description: "A warm bowl of rice appears." },
        "Food": { emoji: "🍱", kind: "food", description: "A delicious meal appears." },
        "Snack": { emoji: "🍪", kind: "snack", description: "A tasty snack bounces." },
        "Hungry": { emoji: "😋", kind: "hungry", description: "A hungry character looks at food." },
        "Thirsty": { emoji: "🥵", kind: "thirsty", description: "A cool drink appears." },
        "Finished eating": { emoji: "🍽️", kind: "finishedEating", description: "The meal is finished." },

        // NEW FOOD ANIMATIONS
        "Dinner": { emoji: "🍲", kind: "dinner", description: "A delicious dinner is served. Watch the steam rise!" },
        "dinner": { emoji: "🍲", kind: "dinner", description: "A delicious dinner is served. Watch the steam rise!" },
        "Breakfast": { emoji: "🍳", kind: "breakfast", description: "A fresh breakfast is being prepared." },
        "Tea": { emoji: "🍵", kind: "tea", description: "Hot tea is poured into a cup." },
        "Coffee": { emoji: "☕", kind: "coffee", description: "A warm cup of coffee is ready." },
        "IceCream": { emoji: "🍦", kind: "icecream", description: "A delicious ice cream bounces." },
        "Chocolate": { emoji: "🍫", kind: "chocolate", description: "A yummy chocolate bar appears." },
        "Sweets": { emoji: "🍬", kind: "sweets", description: "Colourful sweets bounce around." },

        "Mom": { emoji: "👩", kind: "person", description: "Mom waves hello." },
        "Dad": { emoji: "👨", kind: "person", description: "Dad waves hello." },
        "Teacher": { emoji: "👩‍🏫", kind: "teacher", description: "A teacher stands beside a book." },
        "Friend": { emoji: "🧒", kind: "friend", description: "A friend waves hello." },
        "Doctor": { emoji: "🧑‍⚕️", kind: "doctor", description: "A doctor appears." },
        "Grandma": { emoji: "👵", kind: "person", description: "Grandma waves hello." },
        "Grandpa": { emoji: "👴", kind: "person", description: "Grandpa waves hello." },
        "Baby": { emoji: "👶", kind: "baby", description: "A baby gently rocks." },

        "Play": { emoji: "🧸", kind: "play", description: "Toys and balls move around." },
        "Sleep": { emoji: "😴", kind: "sleep", description: "A character sleeps peacefully." },
        "Rest": { emoji: "🛏️", kind: "rest", description: "A character relaxes." },
        "Toilet": { emoji: "🚻", kind: "toilet", description: "A character walks towards the washroom." },
        "Wash hands": { emoji: "🧼", kind: "wash", description: "Soap bubbles appear." },
        "Brush teeth": { emoji: "🪥", kind: "brush", description: "A toothbrush moves." },
        "Read": { emoji: "📖", kind: "read", description: "A book opens." },
        "Draw": { emoji: "🎨", kind: "draw", description: "A crayon draws a colourful line." },
        "Music": { emoji: "🎵", kind: "music", description: "Musical notes float around." },
        "Outside": { emoji: "🌳", kind: "outside", description: "A tree sways in the sunshine." },
        "Go home": { emoji: "🏠", kind: "home", description: "A character moves towards home." },
        "Stop": { emoji: "✋", kind: "stop", description: "A hand shows stop." },
        "Wait": { emoji: "⏳", kind: "wait", description: "An hourglass turns." },
        "Break": { emoji: "🧘", kind: "break", description: "A character takes a calm break." },
        "Finished": { emoji: "✅", kind: "finished", description: "The activity is complete." }
    };


    // --------------------------------------------------------
    // 3. ANIMATION CSS
    // --------------------------------------------------------

    const css = `
    #communication .nb-scene-stage {
        position: relative;
        min-height: 350px;
        width: 100%;
        box-sizing: border-box;
        margin: 18px 0;
        padding: 20px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        gap: 15px;
        border-radius: 24px;
        background: linear-gradient(135deg,#e5f5ff,#f2edff,#fff4e9);
    }

    #communication .nb-message-bubble {
        position: relative;
        z-index: 10;
        max-width: 90%;
        padding: 13px 24px;
        border: 3px solid #aaa8ed;
        border-radius: 20px;
        background: white;
        color: #37366d;
        font-size: clamp(17px,3vw,24px);
        font-weight: 800;
        text-align: center;
        box-shadow: 0 7px 20px #5555aa22;
        animation: nbPop .45s ease-out;
    }

    #communication .nb-visual-area {
        position: relative;
        width: min(100%,620px);
        height: 210px;
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 25px;
    }

    #communication .nb-big-emoji,
    #communication .nb-main-object {
        display: inline-flex;
        justify-content: center;
        align-items: center;
        font-size: clamp(75px,12vw,125px);
        animation: nbFloat 2s ease-in-out infinite;
    }

    #communication .nb-decoration {
        position: absolute;
        z-index: 1;
        font-size: 27px;
        animation: nbFloat 3s ease-in-out infinite;
    }

    #communication .nb-decoration.d1 { top: 20px; left: 10%; }
    #communication .nb-decoration.d2 { top: 30px; right: 12%; animation-delay:.5s; }
    #communication .nb-decoration.d3 { bottom: 20px; left: 18%; animation-delay:1s; }
    #communication .nb-decoration.d4 { bottom: 25px; right: 18%; animation-delay:1.4s; }

    #communication .nb-pour-scene {
        display:flex;
        align-items:flex-end;
        justify-content:center;
        gap:28px;
        height:170px;
        position:relative;
    }

    #communication .nb-pitcher {
        font-size:75px;
        transform-origin:70% 80%;
        animation:nbPourTilt 2.5s ease-in-out infinite;
    }

    #communication .nb-glass {
        position:relative;
        width:75px;
        height:115px;
        border:5px solid #65a6d5;
        border-top:0;
        border-radius:5px 5px 18px 18px;
        overflow:hidden;
        background:#ffffffa8;
    }

    #communication .nb-liquid {
        position:absolute;
        bottom:0;
        width:100%;
        height:5%;
        animation:nbFillGlass 3s ease-in-out infinite;
    }

    #communication .nb-liquid.water { background:linear-gradient(#9ceaff,#28a9ed); }
    #communication .nb-liquid.milk { background:linear-gradient(#fff,#e7eef4); }
    #communication .nb-liquid.juice { background:linear-gradient(#ffd46b,#ff8b21); }

    #communication .nb-water-stream {
        position:absolute;
        left:45%;
        top:35px;
        width:9px;
        height:80px;
        border-radius:20px;
        background:#57c8f5;
        animation:nbWaterStream 1s ease-in-out infinite;
    }

    #communication .nb-food-plate {
        width:165px;
        height:165px;
        border-radius:50%;
        border:10px solid white;
        background:#e7f3ff;
        box-shadow:0 7px 20px #566a8622;
        display:flex;
        align-items:center;
        justify-content:center;
        animation:nbPlateBounce 2s ease-in-out infinite;
    }

    #communication .nb-food-item {
        font-size:95px;
        animation:nbFoodWiggle 1.7s ease-in-out infinite;
    }

    #communication .nb-food-side {
        font-size:42px;
        animation:nbFloat 2s ease-in-out infinite;
    }

    #communication .nb-person {
        font-size:115px;
        animation:nbWave 1.4s ease-in-out infinite;
        transform-origin:bottom center;
    }

    #communication .nb-heart {
        position:absolute;
        font-size:32px;
        animation:nbHeartFloat 2.2s ease-in-out infinite;
    }

    #communication .nb-ball { font-size:70px; animation:nbBallBounce 1s infinite; }
    #communication .nb-toy { font-size:80px; animation:nbToyMove 2s infinite; }
    #communication .nb-bed { font-size:100px; animation:nbFloat 3s infinite; }
    #communication .nb-zzz { font-size:28px; animation:nbZzz 2s infinite; }
    #communication .nb-soap { font-size:80px; animation:nbSoap 1.5s infinite; }
    #communication .nb-teeth { font-size:95px; animation:nbTeeth 2s infinite; }
    #communication .nb-toothbrush { font-size:75px; animation:nbBrushMove 1s infinite; }
    #communication .nb-book { font-size:110px; animation:nbBookOpen 2s infinite; }
    #communication .nb-pencil { font-size:85px; animation:nbDrawMove 2s infinite; }
    #communication .nb-tree { font-size:120px; animation:nbTreeSway 2.5s infinite; }
    #communication .nb-house { font-size:110px; animation:nbHouseBounce 2s infinite; }
    #communication .nb-walker { font-size:65px; animation:nbWalk 2s infinite; }
    #communication .nb-hourglass { font-size:105px; animation:nbTurn 3s infinite; }

    /* NEW DINNER ANIMATION */
    #communication .nb-dinner-plate {
        font-size:115px;
        animation:nbDinner 2s ease-in-out infinite;
    }

    #communication .nb-steam {
        position:absolute;
        top:5px;
        font-size:35px;
        animation:nbSteam 2s ease-in-out infinite;
    }

    /* NEW BREAKFAST ANIMATION */
    #communication .nb-breakfast-pan {
        font-size:105px;
        animation:nbPan 1.5s ease-in-out infinite;
    }

    #communication .nb-toast {
        font-size:75px;
        animation:nbToast 2s ease-in-out infinite;
    }

    #communication .nb-egg {
        font-size:75px;
        animation:nbEgg 1.5s ease-in-out infinite;
    }

    /* NEW TEA AND COFFEE */
    #communication .nb-hot-cup {
        font-size:115px;
        animation:nbCup 2s ease-in-out infinite;
    }

    #communication .nb-cup-steam {
        position:absolute;
        top:5px;
        font-size:40px;
        animation:nbSteam 1.7s ease-in-out infinite;
    }

    #communication .nb-spoon {
        font-size:55px;
        animation:nbSpoon 1.5s infinite;
    }

    /* NEW ICE CREAM */
    #communication .nb-icecream {
        font-size:125px;
        animation:nbIceCream 1.5s ease-in-out infinite;
    }

    #communication .nb-ice-drip {
        position:absolute;
        font-size:28px;
        animation:nbDrip 2s infinite;
    }

    /* NEW CHOCOLATE */
    #communication .nb-chocolate {
        font-size:120px;
        animation:nbChocolate 1.5s infinite;
    }

    #communication .nb-choco-heart {
        position:absolute;
        font-size:35px;
        animation:nbHeartFloat 2s infinite;
    }

    /* NEW SWEETS */
    #communication .nb-sweet {
        font-size:65px;
        animation:nbSweetBounce 1.2s ease-in-out infinite;
    }

    #communication .nb-sweets-center {
        font-size:85px;
        animation:nbFloat 1.5s infinite;
    }

    #communication .nb-bubble {
        position:absolute;
        width:20px;
        height:20px;
        border-radius:50%;
        border:3px solid #8bdaf4;
        background:#ffffffaa;
        animation:nbBubbleUp 2s linear infinite;
    }

    #communication .aac-card.selected {
        border:3px solid #7478df !important;
        background:#f0f0ff !important;
        box-shadow:0 0 0 4px #777be522;
    }

    @keyframes nbPop {
        from {opacity:0;transform:scale(.8) translateY(12px);}
        to {opacity:1;transform:scale(1) translateY(0);}
    }

    @keyframes nbFloat {
        0%,100% {transform:translateY(0);}
        50% {transform:translateY(-13px);}
    }

    @keyframes nbPourTilt {
        0%,100% {transform:rotate(-5deg);}
        35%,65% {transform:rotate(-35deg);}
    }

    @keyframes nbFillGlass {
        0% {height:5%;}
        70%,100% {height:78%;}
    }

    @keyframes nbWaterStream {
        0%,100% {opacity:0;transform:scaleY(.2);}
        30%,75% {opacity:1;transform:scaleY(1);}
    }

    @keyframes nbPlateBounce {
        0%,100% {transform:translateY(0) rotate(-2deg);}
        50% {transform:translateY(-8px) rotate(2deg);}
    }

    @keyframes nbFoodWiggle {
        0%,100% {transform:rotate(-7deg) scale(1);}
        50% {transform:rotate(7deg) scale(1.08);}
    }

    @keyframes nbWave {
        0%,100% {transform:rotate(-7deg);}
        50% {transform:rotate(8deg);}
    }

    @keyframes nbHeartFloat {
        0% {transform:translateY(20px) scale(.5);opacity:0;}
        50% {opacity:1;}
        100% {transform:translateY(-75px) scale(1.2);opacity:0;}
    }

    @keyframes nbBallBounce {
        0%,100% {transform:translateY(15px);}
        50% {transform:translateY(-55px);}
    }

    @keyframes nbToyMove {
        0%,100% {transform:translateX(-10px) rotate(-8deg);}
        50% {transform:translateX(18px) rotate(8deg);}
    }

    @keyframes nbZzz {
        0% {transform:translateY(20px);opacity:0;}
        50% {opacity:1;}
        100% {transform:translateY(-35px);opacity:0;}
    }

    @keyframes nbSoap {
        0%,100% {transform:rotate(-8deg);}
        50% {transform:rotate(8deg) scale(1.1);}
    }

    @keyframes nbTeeth {
        0%,100% {transform:scale(1);}
        50% {transform:scale(1.08);}
    }

    @keyframes nbBrushMove {
        0%,100% {transform:translateX(-12px) rotate(-15deg);}
        50% {transform:translateX(18px) rotate(15deg);}
    }

    @keyframes nbBookOpen {
        0%,100% {transform:rotateY(0) scale(.95);}
        50% {transform:rotateY(18deg) scale(1.08);}
    }

    @keyframes nbDrawMove {
        0%,100% {transform:translate(0,10px) rotate(-20deg);}
        50% {transform:translate(35px,-8px) rotate(10deg);}
    }

    @keyframes nbBubbleUp {
        0% {transform:translateY(10px) scale(.5);opacity:0;}
        30% {opacity:1;}
        100% {transform:translateY(-95px) scale(1.2);opacity:0;}
    }

    @keyframes nbTreeSway {
        0%,100% {transform:rotate(-5deg);}
        50% {transform:rotate(5deg);}
    }

    @keyframes nbHouseBounce {
        0%,100% {transform:translateY(0);}
        50% {transform:translateY(-10px);}
    }

    @keyframes nbWalk {
        0%,100% {transform:translateX(-20px);}
        50% {transform:translateX(30px);}
    }

    @keyframes nbTurn {
        0%,40% {transform:rotate(0);}
        60%,100% {transform:rotate(180deg);}
    }

    /* NEW FOOD KEYFRAMES */

    @keyframes nbDinner {
        0%,100% {transform:translateY(0) rotate(-5deg);}
        50% {transform:translateY(-15px) rotate(5deg) scale(1.08);}
    }

    @keyframes nbSteam {
        0% {transform:translateY(20px) scale(.6);opacity:0;}
        50% {opacity:1;}
        100% {transform:translateY(-40px) scale(1.2);opacity:0;}
    }

    @keyframes nbPan {
        0%,100% {transform:rotate(-8deg) translateY(0);}
        50% {transform:rotate(8deg) translateY(-10px);}
    }

    @keyframes nbToast {
        0%,100% {transform:translateY(15px);}
        50% {transform:translateY(-20px);}
    }

    @keyframes nbEgg {
        0%,100% {transform:scale(1) rotate(-5deg);}
        50% {transform:scale(1.15) rotate(5deg);}
    }

    @keyframes nbCup {
        0%,100% {transform:translateY(0) rotate(-5deg);}
        50% {transform:translateY(-12px) rotate(5deg);}
    }

    @keyframes nbSpoon {
        0%,100% {transform:rotate(-25deg);}
        50% {transform:rotate(25deg);}
    }

    @keyframes nbIceCream {
        0%,100% {transform:translateY(0) rotate(-8deg);}
        50% {transform:translateY(-20px) rotate(8deg) scale(1.1);}
    }

    @keyframes nbDrip {
        0% {transform:translateY(-10px);opacity:0;}
        50% {opacity:1;}
        100% {transform:translateY(40px);opacity:0;}
    }

    @keyframes nbChocolate {
        0%,100% {transform:rotate(-8deg) scale(1);}
        50% {transform:rotate(8deg) scale(1.12);}
    }

    @keyframes nbSweetBounce {
        0%,100% {transform:translateY(10px) rotate(-10deg);}
        50% {transform:translateY(-30px) rotate(10deg);}
    }

    @media(max-width:600px) {
        #communication .nb-scene-stage {
            min-height:300px;
            padding:12px;
        }

        #communication .nb-visual-area {
            height:180px;
            gap:12px;
        }

        #communication .nb-food-plate {
            width:130px;
            height:130px;
        }

        #communication .nb-food-item {
            font-size:75px;
        }

        #communication .nb-person {
            font-size:90px;
        }
    }

    @media(prefers-reduced-motion:reduce) {
        #communication .nb-scene-stage *,
        #communication .aac-card {
            animation:none !important;
            transition:none !important;
        }
    }

    body.reduce-motion #communication .nb-scene-stage *,
    body.reduce-motion #communication .aac-card {
        animation:none !important;
        transition:none !important;
    }
    `;

    if (!document.getElementById("neurobridge-communication-animations")) {
        const style = document.createElement("style");
        style.id = "neurobridge-communication-animations";
        style.textContent = css;
        document.head.appendChild(style);
    }


    // --------------------------------------------------------
    // 4. ELEMENT HELPER
    // --------------------------------------------------------

    function makeElement(tag, className, content) {
        const element = document.createElement(tag);

        if (className) element.className = className;
        if (content !== undefined) element.textContent = content;

        return element;
    }


    // --------------------------------------------------------
    // 5. DECORATIONS
    // --------------------------------------------------------

    function addDecorations(stage) {
        ["✨", "⭐", "💗", "🌈"].forEach((symbol, index) => {
            const item = makeElement(
                "span",
                "nb-decoration d" + (index + 1),
                symbol
            );

            stage.appendChild(item);
        });
    }


    // --------------------------------------------------------
    // 6. DRINK POURING ANIMATION
    // --------------------------------------------------------

    function createPourScene(stage, kind) {
        const scene = makeElement("div", "nb-pour-scene");

        const pitcherEmoji = kind === "milk" ? "🥛" :
            kind === "juice" ? "🧃" : "🫗";

        const pitcher = makeElement("div", "nb-pitcher", pitcherEmoji);
        const stream = makeElement("div", "nb-water-stream");
        const glass = makeElement("div", "nb-glass");

        const liquid = makeElement(
            "div",
            "nb-liquid " + kind
        );

        glass.appendChild(liquid);

        scene.append(pitcher, stream, glass);
        stage.appendChild(scene);
    }


    // --------------------------------------------------------
    // 7. GENERAL FOOD ANIMATION
    // --------------------------------------------------------

    function createFoodScene(stage, emoji) {
        const area = makeElement("div", "nb-visual-area");

        const side1 = makeElement("span", "nb-food-side", "✨");
        const plate = makeElement("div", "nb-food-plate");
        const food = makeElement("span", "nb-food-item", emoji);
        const side2 = makeElement("span", "nb-food-side", "💛");

        plate.appendChild(food);
        area.append(side1, plate, side2);
        stage.appendChild(area);
    }


    // --------------------------------------------------------
    // 8. DINNER ANIMATION
    // --------------------------------------------------------

    function createDinnerScene(stage) {
        const area = makeElement("div", "nb-visual-area");

        const steam1 = makeElement("span", "nb-steam", "♨️");
        steam1.style.left = "30%";

        const steam2 = makeElement("span", "nb-steam", "♨️");
        steam2.style.right = "30%";
        steam2.style.animationDelay = ".8s";

        const plate = makeElement("div", "nb-dinner-plate", "🍲");

        const side = makeElement("span", "nb-food-side", "🥗");

        area.append(steam1, steam2, plate, side);
        stage.appendChild(area);
    }


    // --------------------------------------------------------
    // 9. BREAKFAST ANIMATION
    // --------------------------------------------------------

    function createBreakfastScene(stage) {
        const area = makeElement("div", "nb-visual-area");

        const pan = makeElement("span", "nb-breakfast-pan", "🍳");
        const toast = makeElement("span", "nb-toast", "🍞");
        const egg = makeElement("span", "nb-egg", "🥞");

        area.append(pan, toast, egg);
        stage.appendChild(area);
    }


    // --------------------------------------------------------
    // 10. TEA AND COFFEE ANIMATIONS
    // --------------------------------------------------------

    function createHotDrinkScene(stage, kind) {
        const area = makeElement("div", "nb-visual-area");

        const emoji = kind === "tea" ? "🍵" : "☕";

        const cup = makeElement("span", "nb-hot-cup", emoji);

        const steam1 = makeElement("span", "nb-cup-steam", "♨️");
        steam1.style.left = "35%";

        const steam2 = makeElement("span", "nb-cup-steam", "♨️");
        steam2.style.right = "30%";
        steam2.style.animationDelay = ".8s";

        const spoon = makeElement("span", "nb-spoon", "🥄");

        area.append(steam1, steam2, cup, spoon);
        stage.appendChild(area);
    }


    // --------------------------------------------------------
    // 11. ICE CREAM ANIMATION
    // --------------------------------------------------------

    function createIceCreamScene(stage) {
        const area = makeElement("div", "nb-visual-area");

        const icecream = makeElement("span", "nb-icecream", "🍦");

        const drip1 = makeElement("span", "nb-ice-drip", "💧");
        drip1.style.left = "30%";

        const drip2 = makeElement("span", "nb-ice-drip", "💧");
        drip2.style.right = "30%";
        drip2.style.animationDelay = ".8s";

        area.append(drip1, icecream, drip2);
        stage.appendChild(area);
    }


    // --------------------------------------------------------
    // 12. CHOCOLATE ANIMATION
    // --------------------------------------------------------

    function createChocolateScene(stage) {
        const area = makeElement("div", "nb-visual-area");

        const heart1 = makeElement("span", "nb-choco-heart", "💗");
        heart1.style.left = "20%";

        const heart2 = makeElement("span", "nb-choco-heart", "💖");
        heart2.style.right = "20%";
        heart2.style.animationDelay = ".7s";

        const chocolate = makeElement(
            "span",
            "nb-chocolate",
            "🍫"
        );

        area.append(heart1, heart2, chocolate);
        stage.appendChild(area);
    }


    // --------------------------------------------------------
    // 13. SWEETS ANIMATION
    // --------------------------------------------------------

    function createSweetsScene(stage) {
        const area = makeElement("div", "nb-visual-area");

        const sweetEmojis = ["🍬", "🍭", "🍬", "🍡", "🍬"];

        sweetEmojis.forEach((emoji, index) => {
            const sweet = makeElement(
                "span",
                "nb-sweet",
                emoji
            );

            sweet.style.animationDelay = (index * .2) + "s";
            area.appendChild(sweet);
        });

        stage.appendChild(area);
    }


    // --------------------------------------------------------
    // 14. PEOPLE ANIMATION
    // --------------------------------------------------------

    function createPersonScene(stage, emoji) {
        const area = makeElement("div", "nb-visual-area");

        const heart1 = makeElement("span", "nb-heart", "💗");
        heart1.style.left = "22%";

        const heart2 = makeElement("span", "nb-heart", "💖");
        heart2.style.right = "22%";
        heart2.style.animationDelay = ".8s";

        const person = makeElement("div", "nb-person", emoji);

        area.append(heart1, heart2, person);
        stage.appendChild(area);
    }


    // --------------------------------------------------------
    // 15. OTHER ACTION ANIMATIONS
    // --------------------------------------------------------

    function createActionScene(stage, word, emoji, kind) {
        const area = makeElement("div", "nb-visual-area");

        switch (kind) {
            case "play":
                area.append(
                    makeElement("span", "nb-toy", "🧸"),
                    makeElement("span", "nb-ball", "⚽"),
                    makeElement("span", "nb-toy", "🚗")
                );
                break;

            case "sleep":
                area.append(
                    makeElement("span", "nb-bed", "🛏️"),
                    makeElement("span", "nb-zzz", "Z z z"),
                    makeElement("span", "nb-big-emoji", "😴")
                );
                break;

            case "rest":
                area.append(
                    makeElement("span", "nb-bed", "🛏️"),
                    makeElement("span", "nb-big-emoji", "😌")
                );
                break;

            case "toilet":
                area.append(
                    makeElement("span", "nb-walker", "🧒"),
                    makeElement("span", "nb-main-object", "🚻")
                );
                break;

            case "wash":
                area.append(
                    makeElement("span", "nb-soap", "🧼"),
                    makeElement("span", "nb-big-emoji", "👐"),
                    makeElement("span", "nb-soap", "💦")
                );

                for (let i = 0; i < 5; i++) {
                    const bubble = makeElement("span", "nb-bubble");
                    bubble.style.left = (15 + i * 16) + "%";
                    bubble.style.animationDelay = (i * .3) + "s";
                    area.appendChild(bubble);
                }
                break;

            case "brush":
                area.append(
                    makeElement("span", "nb-teeth", "😁"),
                    makeElement("span", "nb-toothbrush", "🪥"),
                    makeElement("span", "nb-big-emoji", "✨")
                );
                break;

            case "read":
                area.append(
                    makeElement("span", "nb-book", "📖"),
                    makeElement("span", "nb-big-emoji", "⭐")
                );
                break;

            case "draw":
                area.append(
                    makeElement("span", "nb-pencil", "🖍️"),
                    makeElement("span", "nb-big-emoji", "🎨")
                );
                break;

            case "music":
                area.append(
                    makeElement("span", "nb-main-object", "🎵"),
                    makeElement("span", "nb-big-emoji", "🎶"),
                    makeElement("span", "nb-big-emoji", "🎼")
                );
                break;

            case "outside":
                area.append(
                    makeElement("span", "nb-big-emoji", "☀️"),
                    makeElement("span", "nb-tree", "🌳"),
                    makeElement("span", "nb-big-emoji", "🦋")
                );
                break;

            case "home":
                area.append(
                    makeElement("span", "nb-walker", "🧒"),
                    makeElement("span", "nb-house", "🏠")
                );
                break;

            case "wait":
                area.append(
                    makeElement("span", "nb-hourglass", "⏳"),
                    makeElement("span", "nb-big-emoji", "⌛")
                );
                break;

            case "break":
                area.append(
                    makeElement("span", "nb-big-emoji", "🧘"),
                    makeElement("span", "nb-big-emoji", "🌿")
                );
                break;

            case "finished":
            case "finishedEating":
                area.append(
                    makeElement("span", "nb-main-object", "✅"),
                    makeElement("span", "nb-big-emoji", "🎉")
                );
                break;

            case "thirsty":
                area.append(
                    makeElement("span", "nb-big-emoji", "🥵"),
                    makeElement("span", "nb-main-object", "🥛")
                );
                break;

            case "hungry":
                area.append(
                    makeElement("span", "nb-big-emoji", "😋"),
                    makeElement("span", "nb-main-object", "🍱")
                );
                break;

            case "stop":
                area.append(
                    makeElement("span", "nb-main-object", "✋"),
                    makeElement("span", "nb-big-emoji", "🛑")
                );
                break;

            case "yes":
                area.append(
                    makeElement("span", "nb-main-object", "👍"),
                    makeElement("span", "nb-big-emoji", "😊")
                );
                break;

            case "point":
                area.append(
                    makeElement("span", "nb-main-object", "👉"),
                    makeElement("span", "nb-big-emoji", "💡")
                );
                break;

            case "heart":
                area.append(
                    makeElement("span", "nb-main-object", "💖"),
                    makeElement("span", "nb-big-emoji", "✨")
                );
                break;

            case "help":
                area.append(
                    makeElement("span", "nb-person", "🧒"),
                    makeElement("span", "nb-main-object", "🆘")
                );
                break;

            case "more":
                ["➕", "✨", "⭐", "💗"].forEach((item, index) => {
                    const element = makeElement("span", "nb-big-emoji", item);
                    element.style.animationDelay = (index * .25) + "s";
                    area.appendChild(element);
                });
                break;

            default:
                area.appendChild(
                    makeElement("span", "nb-main-object", emoji)
                );
        }

        stage.appendChild(area);
    }


    // --------------------------------------------------------
    // 16. RENDER SELECTED ANIMATION
    // --------------------------------------------------------

    function renderScene(word) {
        const stage = document.getElementById("sceneStage");
        if (!stage) return;

        const data = pictures[word] || {
            emoji: "🌟",
            kind: "default",
            description: "Your selected picture."
        };

        const message = messages[word] || ("I want " + word + ".");

        const title = document.getElementById("sceneTitle");
        const description = document.getElementById("sceneDescription");
        const status = document.getElementById("sceneStatus");
        const sceneWord = document.getElementById("sceneWord");
        const caption = document.getElementById("sceneCaption");

        if (title) title.textContent = "💬 My Message";
        if (description) description.textContent = data.description;
        if (status) status.textContent = "Selected: " + word;
        if (sceneWord) sceneWord.textContent = message;
        if (caption) caption.textContent = data.description;

        stage.replaceChildren();
        stage.className = "nb-scene-stage";

        addDecorations(stage);

        const bubble = makeElement(
            "div",
            "nb-message-bubble",
            "“" + message + "”"
        );

        stage.appendChild(bubble);

        // DRINKS
        if (["water", "milk", "juice"].includes(data.kind)) {
            createPourScene(stage, data.kind);
        }

        // GENERAL FOOD
        else if (
            ["fruit", "banana", "bread", "rice", "food", "snack"].includes(data.kind)
        ) {
            createFoodScene(stage, data.emoji);
        }

        // DINNER
        else if (data.kind === "dinner") {
            createDinnerScene(stage);
        }

        // BREAKFAST
        else if (data.kind === "breakfast") {
            createBreakfastScene(stage);
        }

        // TEA
        else if (data.kind === "tea") {
            createHotDrinkScene(stage, "tea");
        }

        // COFFEE
        else if (data.kind === "coffee") {
            createHotDrinkScene(stage, "coffee");
        }

        // ICE CREAM
        else if (data.kind === "icecream") {
            createIceCreamScene(stage);
        }

        // CHOCOLATE
        else if (data.kind === "chocolate") {
            createChocolateScene(stage);
        }

        // SWEETS
        else if (data.kind === "sweets") {
            createSweetsScene(stage);
        }

        // PEOPLE
        else if (
            ["person", "teacher", "friend", "doctor", "baby"].includes(data.kind)
        ) {
            createPersonScene(stage, data.emoji);
        }

        // OTHER ACTIONS
        else {
            createActionScene(stage, word, data.emoji, data.kind);
        }

        // Highlight selected picture.
        document.querySelectorAll(
            "#communication .aac-card[data-word]"
        ).forEach(card => {
            const selected = card.dataset.word === word;
            card.classList.toggle("selected", selected);
            card.setAttribute("aria-pressed", String(selected));
        });
    }


    // --------------------------------------------------------
    // 17. PICTURE CLICK EVENT
    // --------------------------------------------------------

    document.addEventListener("click", function(event) {
        const card = event.target.closest(
            "#communication .aac-card[data-word]"
        );

        if (!card) return;

        renderScene(card.dataset.word);
    });


    // --------------------------------------------------------
    // 18. RESET SCENE
    // --------------------------------------------------------

    function resetScene() {
        const stage = document.getElementById("sceneStage");
        if (!stage) return;

        stage.replaceChildren();
        stage.className = "nb-scene-stage";

        addDecorations(stage);

        const bubble = makeElement(
            "div",
            "nb-message-bubble",
            "Hello! Choose a picture to tell me what you need."
        );

        const character = makeElement(
            "div",
            "nb-person",
            "🧒"
        );

        stage.append(bubble, character);

        document.querySelectorAll(
            "#communication .aac-card"
        ).forEach(card => {
            card.classList.remove("selected");
            card.setAttribute("aria-pressed", "false");
        });

        const title = document.getElementById("sceneTitle");
        const description = document.getElementById("sceneDescription");
        const status = document.getElementById("sceneStatus");
        const sceneWord = document.getElementById("sceneWord");
        const caption = document.getElementById("sceneCaption");

        if (title) title.textContent = "🌈 Welcome to Communication World!";
        if (description) description.textContent = "Choose any picture above to see its animated action.";
        if (status) status.textContent = "Ready to explore";
        if (sceneWord) sceneWord.textContent = "Choose a picture";
        if (caption) caption.textContent = "Your animated picture will appear here.";
    }


    // --------------------------------------------------------
    // 19. CLEAR BUTTON
    // --------------------------------------------------------

    document.addEventListener("click", function(event) {
        const button = event.target.closest(
            "#communication button"
        );

        if (!button) return;

        if (button.textContent.trim().toLowerCase() === "clear") {
            resetScene();
        }
    });


    // --------------------------------------------------------
    // 20. INITIALIZE
    // --------------------------------------------------------

    function initialize() {
        if (!document.getElementById("sceneStage")) return;
        resetScene();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize);
    } else {
        initialize();
    }

    window.renderCommunicationScene = renderScene;

})();
