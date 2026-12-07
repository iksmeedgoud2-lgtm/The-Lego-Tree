addLayer("r", {
    name: "Refined Oil", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "R", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: true,
		points: new Decimal(0),
    }},
    color: "#452808",
    requires: new Decimal(10), // Can be a function that takes requirement increases into account
    resource: "Refined Oil", // Name of prestige currency
    baseResource: "points", // Name of resource prestige is based on
    baseAmount() {return player.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    softcap: new Decimal(1e15), 
    softcapPower: new Decimal(0.25),
    doReset(resettingLayer) {
        // Don't reset if triggered by the same row or a lower row
        if (layers[resettingLayer].row <= this.row || ["rd", "bd", "yd"].includes(resettingLayer)) return;

        let keep = [];
        let keptUpgrades = [];
    
        // Check if the milestone is unlocked (or being unlocked on this reset)
        if (hasMilestone("p", 0)) {
            if (hasUpgrade("r", 15)) keptUpgrades.push(15);
            if (hasUpgrade("r", 25)) keptUpgrades.push(25);
        }
        if (hasMilestone("p", 1)) {
            if (hasUpgrade("r", 14)) keptUpgrades.push(14);
            if (hasUpgrade("r", 24)) keptUpgrades.push(24);
        }
        if (hasMilestone("p", 2)) {
            if (hasUpgrade("r", 13)) keptUpgrades.push(13);
            if (hasUpgrade("r", 23)) keptUpgrades.push(23);
        }
        if (hasMilestone("p", 3)) {
            if (hasUpgrade("r", 12)) keptUpgrades.push(12);
            if (hasUpgrade("r", 22)) keptUpgrades.push(22);
        }
        if (hasMilestone("p", 4)) {
            if (hasUpgrade("r", 11)) keptUpgrades.push(11);
            if (hasUpgrade("r", 21)) keptUpgrades.push(21);
        }

        // Wipe the layer normally
        layerDataReset(this.layer, keep);

        // Restore only the saved upgrades
        player[this.layer].upgrades.push(...keptUpgrades);
    },
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        // add
        if (hasUpgrade('p', 12)) mult = mult.add(5)
        if (hasUpgrade('yd', 12)) mult = mult.add(10)
        if (hasUpgrade('bd', 13)) mult = mult.add(10)
        if (hasUpgrade('rd', 14)) mult = mult.add(10)
        // mults
        if (hasUpgrade('r', 22)) mult = mult.times(upgradeEffect('r', 22))
        if (hasUpgrade('d', 21)) mult = mult.times(2)
        if (hasUpgrade('d', 24)) mult = mult.times(upgradeEffect('d', 24))
        // exp
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        let exp = new Decimal(1)
        if (hasUpgrade('rd', 23)) exp = exp.times(1.05)
        return exp
    },
    row: 0, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "r", description: "r: Reset for Refined Oil", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){return true},
passiveGeneration(){
    if (hasUpgrade('p', 15)) return 0.01
    return 0
},
upgrades: {
    11: {
    title: "Get a pumpjack!",
    description: "+1 oil/s.",
    cost: new Decimal(1),
    },
    12: {
    title: "Two more pumpjacks.",
    description: "+2 oil/s.",
    cost: new Decimal(2),
        unlocked(){
            return hasUpgrade(this.layer,11)|| hasMilestone("p", 3)
        },
    },
    13:{
    title: "Faster pumjacks.",
    description: "x2 oil/s.",
    cost: new Decimal(5),
        unlocked(){
            return hasUpgrade(this.layer,12)|| hasMilestone("p", 2)
        },
    },
    14:{
    title: "Even faster pumjacks.",
    description: "x2 oil/s again.",
    cost: new Decimal(10),
        unlocked(){
            return hasUpgrade(this.layer,13)|| hasMilestone("p", 1)
        },
    },
    15:{
    title: "Dye?",
    description: "Unlock a new layer.",
    cost: new Decimal(20),
    onPurchase() {
            player.d.unlocked = true
        },
        unlocked(){
            return hasUpgrade(this.layer,14)|| hasMilestone("p", 0) 
        },
    },
    21:{
    title: "Even even faster.",
    description: "Refined oil boost oil.",
        effect() {
        return player[this.layer].points.add(1).pow(0.5)
        },
    effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
    cost: new Decimal(25),
        unlocked(){
            return hasUpgrade(this.layer,15) && hasUpgrade(this.layer,14)&& hasUpgrade(this.layer,13)&& hasUpgrade(this.layer,12)&& hasUpgrade(this.layer,11)|| hasMilestone("p", 4)
        },   
    },
    22:{
    title: "Oilier oil.",
    description: "Oil boost Refined Oil.",
    cost: new Decimal(50),
        effect() {
        return player.points.add(1).pow(0.2)
        },
    effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
        unlocked(){
            return hasUpgrade(this.layer,21)|| hasMilestone("p", 3)
        },
    },
    23:{
    title: "Faster^2 pumpjacks.",
    description: "^1.1 oil production.",
    cost: new Decimal(300),
        unlocked(){
            return hasUpgrade(this.layer,22)|| hasMilestone("p", 2)
        },
    },
    24:{
    title: "Dyed.",
    description: "x2 dye production.",
    cost: new Decimal(1000),
        unlocked(){
            return hasUpgrade(this.layer,23)|| hasMilestone("p", 1)
        },
    },
    25:{
    title: "New layer?",
    description: "Unlock a new layer.",
    cost: new Decimal(3000),
    onPurchase() {
            player.p.unlocked = true
        },
        unlocked(){
            return hasUpgrade(this.layer,24)|| hasMilestone("p", 0)
        },
    },
    31: {
    title: "RYB.",
    description: "^1.1 to Red, Yellow and Blue dye gain.",
    cost: new Decimal(2e20),
    unlocked() { 
        return hasUpgrade(this.layer, 25) && hasUpgrade("rd", 15) 
        },
    },
    32: {
    title: "Refined Plastic.",
    description: "^1.1 to Plastic gain.",
    cost: new Decimal(1e21),
        unlocked(){
            return hasUpgrade(this.layer,31)
        },
    },
    33: {
    title: "Stronger buyable!",
    description: "+0.1 base to 'Boost Oil' buyable.",
    cost: new Decimal(1e22),
    unlocked() { 
        return hasUpgrade(this.layer, 32)
        },
    },
    34: {
    title: "Red Boost",
    description: "^1.1 to Red Dye gain.",
    cost: new Decimal(1e24),
    unlocked() { 
        return hasUpgrade(this.layer, 33)
        },
    },
    35: {
    title: "Red Upgrades",
    description: "Unlock more Red Dye upgrades.",
    cost: new Decimal(1e28),
    unlocked() { 
        return hasUpgrade(this.layer, 34)
        },
    },
},
}),

addLayer("p", {
    name: "Plastic", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "P", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
    }},
    doReset(resettingLayer) {
    if (layers[resettingLayer].row <= this.row || ["rd", "bd", "yd"].includes(resettingLayer)) return;
    layerDataReset(this.layer);
    },
    branches: ["r"],
    color: "#e5642c",
    requires: new Decimal(1000), // Can be a function that takes requirement increases into account
    resource: "plastic", // Name of prestige currency
    baseResource: "Refined Oil", // Name of resource prestige is based on
    baseAmount() {return player.r.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.15, // Prestige currency exponent
    softcap: new Decimal(1e15),
    softcapPower: new Decimal(0.2),
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        // mult
        if (hasUpgrade('p', 14)) mult = mult.times(2)
        if (hasUpgrade('bd', 21)) mult = mult.times(upgradeEffect('bd', 21))
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        let exp = new Decimal(1)
        if (hasUpgrade('d', 32)) exp = exp.times(1.1)
        if (hasUpgrade('r', 32)) exp = exp.times(1.1)
        if (hasUpgrade('bd', 23)) exp = exp.times(1.05)
        return exp
    },
    row: 1, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "p", description: "p: Reset for plastic", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){
        return hasUpgrade("r", 25) || player[this.layer].unlocked 
    },
    canReset() { 
        return (hasUpgrade("r", 25) || player[this.layer].unlocked) && tmp[this.layer].baseAmount.gte(tmp[this.layer].requires) 
    },
    tabFormat: {
    "upgrades": {
        content: [
        "main-display",
        "prestige-button",
        "blank",
        "upgrades",
        ],
    },
    "Milestones": {
        content: [
            "milestones"
        ],
    },
},

upgrades:{
    11: {
    title: "More dye.",
    description: "^1.2 dye.",
    cost: new Decimal(2),
    },
    12: {
    title: "Based Refined Oil",
    description: "Add 5 to the Refined Oil base.",
    cost: new Decimal(4),
    unlocked(){
            return hasUpgrade(this.layer,11)
        },
    },
    13: {
    title: "Plastic dye?",
    description: "Plastic boost dye.",
    cost: new Decimal(10),
    unlocked(){
            return hasUpgrade(this.layer,12)
        },
     effect() {
        return player[this.layer].points.add(1).pow(0.5)
        },
    effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
    },
    14: {
    title: "More plastic",
    description: "x2 to plastic.",
    cost: new Decimal(20),
    unlocked(){
            return hasUpgrade(this.layer,13)
        },
    },
    15: {
    title: "Distillation!",
    description: "Get 1% off Refined Oil/s.",
    cost: new Decimal(50),
    unlocked(){
            return hasUpgrade(this.layer,14)
        },
    },
    21: {
    title: "BRY.",
    description: "^1.1 to Blue, Red and Yellow dye gain.",
    cost: new Decimal(4000),
    unlocked() { 
        return hasUpgrade(this.layer, 15) && hasUpgrade("bd", 15) 
        },
    },
    22: {
    title: "Plastic Oil.",
    description: "Plastic boost Oil.",
    cost: new Decimal(1e4),
    unlocked(){
            return hasUpgrade(this.layer,21)
        },
    effect() {
        return player[this.layer].points.add(1).pow(0.25)
        },
    effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
    },
    23: {
    title: "Stronger buyable.",
    description: "+0.1 base to 'Boost Oil' buyable.",
    cost: new Decimal(25e3),
    unlocked() { 
        return hasUpgrade(this.layer, 22)
        },
    },
    24: {
    title: "Blue Boost",
    description: "^1.1 to Blue Dye gain.",
    cost: new Decimal(5e4),
    unlocked() { 
        return hasUpgrade(this.layer, 23)
        },
    },
    25: {
    title: "Blue Upgrades",
    description: "Unlock more Blue Dye upgrades.",
    cost: new Decimal(1e5),
    unlocked() { 
        return hasUpgrade(this.layer, 24)
        },
    },
},
milestones: {
    0: {
        requirementDescription: "Get 1 Plastic",
        effectDescription: "Keep upgrade 15 and 25 in Refined Oil.",
        done() { return player.p.points.gte(1) },
    },
    1: {
        requirementDescription: "Get 3 Plastic",
        effectDescription: "Keep upgrade 14 and 24 in Refined Oil.",
        done() { return player.p.points.gte(3) },
        unlocked() { return hasMilestone(this.layer, 0) },
    },
    2: {
        requirementDescription: "Get 7 Plastic",
        effectDescription: "Keep upgrade 13 and 23 in Refined Oil.",
        done() { return player.p.points.gte(7) },
        unlocked() { return hasMilestone(this.layer, 1) },
    },
    3: {
        requirementDescription: "Get 15 Plastic",
        effectDescription: "You know it by now. Keep upgrade 12 and 22 in Refined Oil.",
        done() { return player.p.points.gte(15) },
        unlocked() { return hasMilestone(this.layer, 2) },
    },
    4: {
        requirementDescription: "Get 30 Plastic",
        effectDescription: "Keep upgrade 11 and 21 in Refined Oil.",
        done() { return player.p.points.gte(30) },
        unlocked() { return hasMilestone(this.layer, 3) },
    },
},
}),

addLayer("d", {
    name: "Dye", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "D", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 1, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(1),
    }},
    doReset(resettingLayer) {
    if (resettingLayer == "p" || layers[resettingLayer].row <= this.row) return;
    let keep = [];
    let keptUpgrades = [];
    let buyable11Amount = new Decimal(getBuyableAmount(this.layer, 11));

    // Milestone 0: Keep upgrade 22
    if (
        (resettingLayer == "rd" && (hasMilestone("rd", 0) || layers.rd.milestones[0].done())) ||
        (resettingLayer == "yd" && (hasMilestone("yd", 0) || layers.yd.milestones[0].done())) ||
        (resettingLayer == "bd" && (hasMilestone("bd", 0) || layers.bd.milestones[0].done()))
    ) {
        if (hasUpgrade("d", 22)) keptUpgrades.push(22);
    }

    // Milestone 1: Keep upgrades 15 & 21 and buyable 11
    let keepMilestone2 =
        (resettingLayer == "rd" && (hasMilestone("rd", 1) || layers.rd.milestones[1].done())) ||
        (resettingLayer == "yd" && (hasMilestone("yd", 1) || layers.yd.milestones[1].done())) ||
        (resettingLayer == "bd" && (hasMilestone("bd", 1) || layers.bd.milestones[1].done()));

    if (keepMilestone2) {
        if (hasUpgrade("d", 15)) keptUpgrades.push(15);
        if (hasUpgrade("d", 21)) keptUpgrades.push(21);
    }

    layerDataReset(this.layer, keep);
    player[this.layer].upgrades.push(...keptUpgrades);

    if (keepMilestone2) {
        setBuyableAmount(this.layer, 11, buyable11Amount);
    }
    },
    shouldNotify() {
        return hasUpgrade("d", 15) && tmp.d.buyables[11].canAfford
    },
    glowColor: "#890037",
    color: "#dc4b85",
    requires: new Decimal(0), // Can be a function that takes requirement increases into account
    resource: "dye", // Name of prestige currency
    baseResource: "", // Name of resource prestige is based on
    baseAmount() {return player.r.points}, // Get the current amount of baseResource
    type: "none", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    row: 0, // Row the layer is in on the tree (0 is the first row)
    // Calculate how much dye you gain per second
    dyeGain() {
        if (!player[this.layer].unlocked) return new Decimal(0)
        let gain = new Decimal(1) // Produces 1 dye/sec by default
        // mults
        if (hasUpgrade('r', 24)) gain = gain.times(2)
        if (hasUpgrade('d', 12)) gain = gain.times(2)
        if (hasUpgrade('d', 13)) gain = gain.times(2)
        if (hasUpgrade('d', 22)) gain = gain.times(upgradeEffect('d', 22))
        if (hasUpgrade('p', 13)) gain = gain.times(upgradeEffect('p', 13))
        if (hasUpgrade('rd', 11)) gain = gain.times(2)
        if (hasUpgrade('yd', 11)) gain = gain.times(2)
        if (hasUpgrade('bd', 11)) gain = gain.times(2)
        if (hasUpgrade('yd', 21)) gain = gain.times(upgradeEffect('yd', 21))
        // exponents
        if (hasUpgrade('p', 11)) gain = gain.pow(1.2)
        if (hasMilestone('rd', 0)) gain = gain.pow(1.1)
        if (hasMilestone('yd', 0)) gain = gain.pow(1.1)
        if (hasMilestone('bd', 0)) gain = gain.pow(1.1)
        if (hasUpgrade('bd', 12)) gain = gain.pow(1.2)
        if (hasUpgrade('rd', 13)) gain = gain.pow(1.2)
        if (hasUpgrade('yd', 14)) gain = gain.pow(1.2)
        if (hasUpgrade('yd', 23)) gain = gain.pow(1.05)
        gain = softcap(gain, new Decimal(1e15), new Decimal(0.6))
        return gain
    },
    update(diff) {
        if (hasUpgrade("r", 15)) player[this.layer].unlocked = true
        if (player[this.layer].unlocked) {
            player[this.layer].points = player[this.layer].points.add(this.dyeGain().times(diff))
        }
    },
    tabFormat:{ 
        "upgrades":{
        "content":[
        "main-display",
        ["display-text", function() { return "You are gaining " + format(layers.d.dyeGain()) + " dye per second" }],
        "blank",
        "upgrades",
    ],
},
    "Buyables": {
        unlocked() { return hasUpgrade("d", 15) }, 
        shouldNotify() { return hasUpgrade("d", 15) && tmp.d.buyables[11].canAfford 
        },
        glowColor: "#890037",
        content: [
            "main-display",
            ["display-text", function() { return "You are gaining " + format(layers.d.dyeGain()) + " dye per second" }],
            "blank",
            "buyables",
        ],
    },
    },
    layerShown(){
        return hasUpgrade("r", 15) || player[this.layer].unlocked 
    },
    canReset() { 
        return hasUpgrade("r", 15) && tmp[this.layer].baseAmount.gte(tmp[this.layer].requires) 
    },
upgrades:{
    11: {
    title: "Colored oil?",
    description: "x2 oil/s.",
    cost: new Decimal(10),
    },
    12: {
    title: "More dye.",
    description: "x2 dye.",
    cost: new Decimal(20),
        unlocked(){
            return hasUpgrade(this.layer,11)
        },
    },
    13: {
    title: "Even more dye.",
    description: "x2 dye again.",
    cost: new Decimal(40),
        unlocked(){
            return hasUpgrade(this.layer,12) && hasUpgrade(this.layer,11)
        },
    },
    14: {
    title: "Oiled up.",
    description: "^1.1 oil/s.",
    cost: new Decimal(75),
        unlocked(){
            return hasUpgrade(this.layer,13)
        },
    },
    15: {
    title: "Buyable?",
    description: "Unlock your first buyable.",
    cost: new Decimal(100),
        unlocked(){
            return hasUpgrade(this.layer,14)|| hasMilestone("rd", 1)|| hasMilestone("yd", 1)|| hasMilestone("bd", 1)
        },
    },
    21: {
    title: "More Refined oil.",
    description: "x2 Refined oil.",
    cost: new Decimal(250),
        unlocked(){
            return hasUpgrade(this.layer,15)|| hasMilestone("rd", 1)|| hasMilestone("yd", 1)|| hasMilestone("bd", 1)
        },
    },
    22: {
    title: "Dyed dye.",
    description: "Dye boost itself.",
    cost: new Decimal(400),
    effect() {
        return player[this.layer].points.add(1).pow(0.2)
        },
    effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
        unlocked(){
            return hasUpgrade(this.layer,21)|| hasMilestone("rd", 0)|| hasMilestone("yd", 0)|| hasMilestone("bd", 0)
        },
    },
    23: {
    title: "Dyed oil.",
    description: "Dye boost oil.",
    cost: new Decimal(1500),
    effect() {
        return player[this.layer].points.add(1).pow(0.25)
        },
    effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
        unlocked(){
            return hasUpgrade(this.layer,22)&&hasUpgrade(this.layer,21)&&hasUpgrade(this.layer,14)
        },
    },
    24: {
    title: "Dyed Refined Oil.",
    description: "Dye boost Refined Oil.",
    cost: new Decimal(6000),
    effect() {
        return player[this.layer].points.add(1).pow(0.15)
        },
    effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
        unlocked(){
            return hasUpgrade(this.layer,23)
        },
    },
    25: {
    title: "Newer layer?",
    description: "Unlock the colored dye layer!",
    cost: new Decimal(25000),
        unlocked(){
            return hasUpgrade(this.layer,24)
        },
    },
    31: {
    title: "YRB",
    description: "^1.1 to Yellow, Red and Blue dye gain.",
    cost: new Decimal(1e19),
        unlocked(){
            return hasUpgrade(this.layer,25) && hasUpgrade("yd",15)
        },
    },
    32: {
    title: "Dyed Plastic.",
    description: "^1.1 to Plastic gain.",
    cost: new Decimal(1e20),
        unlocked(){
            return hasUpgrade(this.layer,31)
        },
    },
    33: {
    title: "Stronger buyable?",
    description: "+0.1 base to 'Boost Oil' buyable.",
    cost: new Decimal(5e20),
    unlocked() { 
        return hasUpgrade(this.layer, 32)
        },
    },
    34: {
    title: "Yellow Boost",
    description: "^1.1 to Yellow Dye gain.",
    cost: new Decimal(1e21),
    unlocked() { 
        return hasUpgrade(this.layer, 33)
        },
    },
    35: {
    title: "Yellow Upgrades",
    description: "Unlock more Yellow Dye upgrades.",
    cost: new Decimal(1e22),
    unlocked() { 
        return hasUpgrade(this.layer, 34)
        },
    },
},

buyables: {
    11: {
        cost(x) { return new Decimal(100).mul(new Decimal(1.6).pow(x)) },
        title: "Boost oil",
        unlocked() { return hasUpgrade(this.layer, 15) }, 
        canAfford() { return player[this.layer].points.gte(this.cost()) },
        buy() {
            player[this.layer].points = player[this.layer].points.sub(this.cost())
            setBuyableAmount(this.layer, this.id, getBuyableAmount(this.layer, this.id).add(1))
        },
        effect(x) {
            let base = new Decimal(1.5)
            if (hasUpgrade('p', 23)) base = base.add(0.1)
            if (hasUpgrade('d', 33)) base = base.add(0.1)
            if (hasUpgrade('r', 33)) base = base.add(0.1)
            if (hasUpgrade('rd', 24)) base = base.add(0.15)
            if (hasUpgrade('yd', 24)) base = base.add(0.15)
            if (hasUpgrade('bd', 24)) base = base.add(0.15)
            return base.pow(x)
        },
        display() {
            let amount = getBuyableAmount(this.layer, this.id)
            let base = new Decimal(1.5)
            if (hasUpgrade('p', 23)) base = base.add(0.1) // Updates the text to show 1.6x
            if (hasUpgrade('d', 33)) base = base.add(0.1)
            if (hasUpgrade('r', 33)) base = base.add(0.1)
            if (hasUpgrade('rd', 24)) base = base.add(0.15)
            if (hasUpgrade('yd', 24)) base = base.add(0.15)
            if (hasUpgrade('bd', 24)) base = base.add(0.15)
            
            return "Multiplies oil gain by " + format(base) + "x per level.<br>" +
            "Amount: " + formatWhole(amount) + "<br>" +
            "Currently: " + format(this.effect()) + "x<br>" +
            "Cost: " + format(this.cost()) + " dye"
        },
    },
},
}),

addLayer("c", {
    name: "Colored dye", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "C", // This appears on the layer's node. Default is the id with the first letter capitalized
    tooltip() { return "Colored Dye" },
    position: 1, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
    }},
    update(diff) {
    if (hasUpgrade("d", 25)) player[this.layer].unlocked = true
    },
    branches: ["d"],
    color: "#e7dbd6",
    doReset(resettingLayer) {
        if (layers[resettingLayer].row <= this.row || ["rd", "yd", "bd"].includes(resettingLayer)) return;
        layerDataReset(this.layer);
    },
    baseAmount() {return player.r.points}, // Get the current amount of baseResource
    type: "none", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    row: 1, // Row the layer is in on the tree (0 is the first row)
    layerShown(){
        return hasUpgrade("d", 25) || player[this.layer].unlocked 
    },
    tabFormat: [
        "blank",
        // Each inner array is a horizontal row in your mini-tree
        ["tree", [
            ["rd","yd","bd"],
        ]]
    ],
    getUpgradeGlowColor() {
        const dyeLayers = [
            { id: "rd", color: "#ff4444" }, // Red
            { id: "yd", color: "#eeff35" }, // Yellow
            { id: "bd", color: "#491ef8" }, // Blue
        ]
        for (let dye of dyeLayers) {
            for (let id in layers[dye.id].upgrades) {
                if (isNaN(id)) continue // Skips "rows" and "cols"
                if (!hasUpgrade(dye.id, id) && tmp[dye.id].upgrades[id].unlocked && canAffordUpgrade(dye.id, id)) {
                    return dye.color
                }
            }
        }
        return null
    },
    shouldNotify() {
        return layers.c.getUpgradeGlowColor() !== null
    },
    glowColor() {
        return layers.c.getUpgradeGlowColor() || "#ff0000"
    },
})
addLayer("rd", {
    name: "Red Dye",
    symbol: "R",
    returnTab: "c",
    color: "#ff4444",
    resource: "red dye",
    row: 2,
    baseResource: "dye",
    baseAmount() { return player.d.points },
    requires: new Decimal(2500),
    canReset() {
    return hasUpgrade("d", 25) && tmp[this.layer].baseAmount.gte(tmp[this.layer].requires)
    },
    type: "normal",
    exponent: 0.2,
    softcap: new Decimal(1000),
    softcapPower: new Decimal(0.2),
    gainMult() {
    let mult = new Decimal(1)
    if (hasUpgrade('rd', 22)) mult = mult.times(10)
    return mult
    },
    gainExp() {
    let exp = new Decimal(1)
    if (hasUpgrade("p", 21)) exp = exp.times(1.1)
    if (hasUpgrade("d", 31)) exp = exp.times(1.1)
    if (hasUpgrade("r", 31)) exp = exp.times(1.1)
    if (hasUpgrade("r", 34)) exp = exp.times(1.1)
    return exp
    },
startData() { return { unlocked: true, points: new Decimal(0) } },
    hotkeys: [
        {key: "R", 
        description: "shift+r: Reset for Red Dye",
        onPress(){if (canReset(this.layer)) doReset(this.layer)},
        unlocked() { return hasUpgrade("d", 25) },
    },
    ],
    tabFormat: {
    "upgrades": {
        content: [
        "main-display",
        "prestige-button",
        "blank",
        "upgrades",
        ],
    },
    "Milestones": {
        content: [
            "milestones"
        ],
    },
},
upgrades:{
    11:{
    title: "Red dye.",
    description: "x2 dye.",
    cost: new Decimal(1),
    },
    12:{
    title: "Red Oil.",
    description: "^1.1 Oil.",
    cost: new Decimal(5),
    unlocked() { return hasUpgrade(this.layer, 11) },
    },
    13:{
    title: "More Red dye.",
    description: "^1.2 dye.",
    cost: new Decimal(20),
    unlocked() { return hasUpgrade(this.layer, 12) },
    },
    14:{
    title: "Red Refined Oil.",
    description: "10 to the Refined Oil base.",
    cost: new Decimal(1000),
    unlocked() { return hasUpgrade(this.layer, 13) },
    },
    15:{
    title: "Refined Oil upgrades.",
    description: "Get more Refined Oil upgrades.",
    cost: new Decimal(3500),
    unlocked() { return hasUpgrade(this.layer, 14) },
    },
    21: {
    title: "Reder Oil",
    description: "Red Dye boosts oil",
    cost: new Decimal(5000),
    unlocked() { return hasUpgrade("r", 35) || hasUpgrade(this.layer, 21) },
    effect() { return player[this.layer].points.add(1).pow(1.5) },
    effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
    },
    22: {
    title: "Reder Red",
    description: "x10 to Red Dye",
    cost: new Decimal(15e3),
    unlocked() { return hasUpgrade(this.layer, 21) },
    },
    23: {
    title: "Refinered Oil.",
    description: "^1.05 Refined Oil",
    cost: new Decimal(5e4),
    unlocked() { return hasUpgrade(this.layer, 22) },
    },
    24: {
    title: "Even Stronger Buyable.",
    description: "+0.15 to 'Boost Oil' buyable.",
    cost: new Decimal(1e5),
    unlocked() { return hasUpgrade(this.layer, 23) },
    },
    25: {
    title: "placeholder",
    description: "placehorlder",
    cost: new Decimal(1e24),
    unlocked() { false },
    },
},
milestones:{
    0: {
        requirementDescription: "Get 2 Red Dye",
        effectDescription: "Keep upgrade 22 in Dye when doing a Red Dye reset and ^1.1 Dye gain.",
        done() { return player.rd.points.gte(2) },
    },
    1: {
        requirementDescription: "Get 10 Red Dye",
        effectDescription: "Keep upgrade 15 and 21 in Dye when doing a Red Dye reset. And keep buyable levels.",
        done() { return player.rd.points.gte(10) },
    },
},
})
addLayer("yd", {
    name: "Yellow Dye",
    symbol: "Y",
    returnTab: "c",
    color: "#eeff35",
    resource: "Yellow dye",
    row: 2,
    baseResource: "dye",
    baseAmount() { return player.d.points },
    requires: new Decimal(2500),
    canReset() {
    return hasUpgrade("d", 25) && tmp[this.layer].baseAmount.gte(tmp[this.layer].requires)
    },
    type: "normal",
    exponent: 0.2,
    softcap: new Decimal(1000),
    softcapPower: new Decimal(0.2),
    gainMult() {
    let mult = new Decimal(1)
    if (hasUpgrade('yd', 22)) mult = mult.times(10)
    return mult
    },
        gainExp() {
        let exp = new Decimal(1)
    if (hasUpgrade("p", 21)) exp = exp.times(1.1)
    if (hasUpgrade("d", 31)) exp = exp.times(1.1)
    if (hasUpgrade("d", 34)) exp = exp.times(1.1)
    if (hasUpgrade("r", 31)) exp = exp.times(1.1)
    return exp
},
    startData() { return { unlocked: true, points: new Decimal(0) } },
    hotkeys: [
        {key: "y", 
        description: "y: Reset for Yellow Dye",
        onPress(){if (canReset(this.layer)) doReset(this.layer)},
        unlocked() { return hasUpgrade("d", 25) },
    },
    ],
    unlocked() { return hasUpgrade("d", 25) },
    tabFormat: {
    "upgrades": {
        content: [
        "main-display",
        "prestige-button",
        "blank",
        "upgrades",
        ],
    },
    "Milestones": {
        content: [
            "milestones"
        ],
    },
},
upgrades:{
    11:{
    title: "Yellow dye.",
    description: "x2 dye.",
    cost: new Decimal(1),
    },
    12:{
    title: "Yellow Refined Oil.",
    description: "10 to the Refined Oil base.",
    cost: new Decimal(5),
    unlocked() { return hasUpgrade(this.layer, 11) },
    },
    13:{
    title: "Yellow Oil.",
    description: "^1.1 Oil.",
    cost: new Decimal(20),
    unlocked() { return hasUpgrade(this.layer, 12) },
    },
    14:{
    title: "More Yellow dye.",
    description: "^1.2 dye.",
    cost: new Decimal(1000),
    unlocked() { return hasUpgrade(this.layer, 13) },
    },
    15:{
    title: "Dye upgrades.",
    description: "Get more Dye upgrades.",
    cost: new Decimal(3500),
    unlocked() { return hasUpgrade(this.layer, 14) },
    },
    21: {
    title: "Yellower Dye",
    description: "Yellow Dye boosts Dye",
    cost: new Decimal(5000),
    unlocked() { return hasUpgrade("d", 35) || hasUpgrade(this.layer, 21) },
    effect() { return player[this.layer].points.add(1).pow(0.75) },
    effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
    },
    22: {
    title: "Yellower Yellow",
    description: "x10 to Yellow Dye",
    cost: new Decimal(15e3),
    unlocked() { return hasUpgrade(this.layer, 21) },
    },
    23: {
    title: "Yellowest Dye",
    description: "^1.05 Dye",
    cost: new Decimal(5e4),
    unlocked() { return hasUpgrade(this.layer, 22) },
    },
    24: {
    title: "Even Stronger Buyable!",
    description: "+0.15 to 'Boost Oil' buyable",
    cost: new Decimal(1e5),
    unlocked() { return hasUpgrade(this.layer, 23) },
    },
    25: {
    title: "placeholder",
    description: "placehorlder",
    cost: new Decimal(1e24),
    unlocked() { false },
    },
},
milestones:{
    0: {
        requirementDescription: "Get 2 Yellow Dye",
        effectDescription: "Keep upgrade 22 in Dye when doing a Yellow Dye reset and ^1.1 Dye gain.",
        done() { return player.yd.points.gte(2) },
    },
    1: {
        requirementDescription: "Get 10 Yellow Dye",
        effectDescription: "Keep upgrade 15 and 21 in Dye when doing a Yellow Dye reset. And keep buyable levels",
        done() { return player.yd.points.gte(10) },
    },
},
})
addLayer("bd", {
    name: "Blue Dye",
    symbol: "B",
    returnTab: "c",
    color: "#491ef8",
    resource: "Blue dye",
    row: 2,
    baseResource: "dye",
    baseAmount() { return player.d.points },
    requires: new Decimal(2500),
    canReset() {
    return hasUpgrade("d", 25) && tmp[this.layer].baseAmount.gte(tmp[this.layer].requires)
    },
    type: "normal",
    exponent: 0.2,
    softcap: new Decimal(1000),
    softcapPower: new Decimal(0.2),
    gainMult() {
    let mult = new Decimal(1)
    if (hasUpgrade('bd', 22)) mult = mult.times(10)
    return mult
    },
    gainExp() {
    let exp = new Decimal(1)
    if (hasUpgrade("p", 21)) exp = exp.times(1.1)
    if (hasUpgrade("p", 24)) exp = exp.times(1.1)
    if (hasUpgrade("d", 31)) exp = exp.times(1.1)
    if (hasUpgrade("r", 31)) exp = exp.times(1.1)
    return exp
},
    startData() { return { unlocked: true, points: new Decimal(0) } },
    hotkeys: [
        {key: "b", 
        description: "b: Reset for Blue Dye", 
        onPress(){if (canReset(this.layer)) doReset(this.layer)},
        unlocked() { return hasUpgrade("d", 25) },
    },
    ],
    unlocked() { return hasUpgrade("d", 25) },
    tabFormat: {
    "upgrades": {
        content: [
        "main-display",
        "prestige-button",
        "blank",
        "upgrades",
        ],
    },
    "Milestones": {
        content: [
            "milestones"
        ],
    },
},
upgrades:{
    11:{
    title: "Blue dye.",
    description: "x2 dye.",
    cost: new Decimal(1),
    },
    12:{
    title: "More Blue dye.",
    description: "^1.2 dye.",
    cost: new Decimal(5),
    unlocked() { return hasUpgrade(this.layer, 11) },
    },
    13:{
    title: "Blue Refined Oil.",
    description: "10 to the Refined Oil base.",
    cost: new Decimal(20),
    unlocked() { return hasUpgrade(this.layer, 12) },
    },
    14:{
    title: "Blue Oil.",
    description: "^1.1 Oil.",
    cost: new Decimal(1000),
    unlocked() { return hasUpgrade(this.layer, 13) },
    },
    15:{
    title: "Plastic upgrades.",
    description: "Get more Plastic upgrades.",
    cost: new Decimal(3500),
    unlocked() { return hasUpgrade(this.layer, 14) },
    },
    21: {
    title: "Bluer Plastic",
    description: "Blue Dye boost Plastic",
    cost: new Decimal(5000),
    unlocked() { return hasUpgrade("p", 25) || hasUpgrade(this.layer, 21) },
    effect() { return player[this.layer].points.add(1).pow(0.5) },
    effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
    },
    22: {
    title: "Bluer Blue",
    description: "x10 to Blue Dye",
    cost: new Decimal(15e3),
    unlocked() { return hasUpgrade(this.layer, 21) },
    },
    23: {
    title: "Bluest Plastic",
    description: "^1.05 Plastic",
    cost: new Decimal(5e4),
    unlocked() { return hasUpgrade(this.layer, 22) },
    },
    24: {
    title: "Even Stronger Buyable?",
    description: "+0.15 to 'Boost Oil' buyable",
    cost: new Decimal(1e5),
    unlocked() { return hasUpgrade(this.layer, 23) },
    },
    25: {
    title: "placeholder",
    description: "placehorlder",
    cost: new Decimal(1e24),
    unlocked() { false },
    },
},
milestones:{
    0: {
        requirementDescription: "Get 2 Blue Dye",
        effectDescription: "Keep upgrade 22 in Dye when doing a Blue Dye reset and ^1.1 Dye gain.",
        done() { return player.bd.points.gte(2) },
    },
    1: {
        requirementDescription: "Get 10 Blue Dye",
        effectDescription: "Keep upgrade 15 and 21 in Dye when doing a Blue Dye reset. And keep buyable levels",
        done() { return player.bd.points.gte(10) },
    },
},
})