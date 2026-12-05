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
        // mults
        if (hasUpgrade('r', 22)) mult = mult.times(upgradeEffect('r', 22))
        if (hasUpgrade('d', 21)) mult = mult.times(2)
        if (hasUpgrade('d', 24)) mult = mult.times(upgradeEffect('d', 24))
        // exp
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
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
    cost: new Decimal(200),
        unlocked(){
            return hasUpgrade(this.layer,22)|| hasMilestone("p", 2)
        },
    },
    24:{
    title: "Dyed.",
    description: "x2 dye production.",
    cost: new Decimal(500),
        unlocked(){
            return hasUpgrade(this.layer,23)|| hasMilestone("p", 1)
        },
    },
    25:{
    title: "New layer?",
    description: "Unlock a new layer.",
    cost: new Decimal(1000),
    onPurchase() {
            player.p.unlocked = true
        },
        unlocked(){
            return hasUpgrade(this.layer,24)|| hasMilestone("p", 0)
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
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        // add
        // mult
        if (hasUpgrade('p', 14)) mult = mult.times(2)
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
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
    layerDataReset(this.layer);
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
        // exponents
        if (hasUpgrade('p', 11)) gain = gain.pow(1.2)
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
            return hasUpgrade(this.layer,12)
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
            return hasUpgrade(this.layer,14)
        },
    },
    21: {
    title: "More Refined oil.",
    description: "x2 Refined oil.",
    cost: new Decimal(250),
        unlocked(){
            return hasUpgrade(this.layer,15)
        },
    },
    22: {
    title: "Dyed dye.",
    description: "Dye boost itself.",
    cost: new Decimal(500),
    effect() {
        return player[this.layer].points.add(1).pow(0.2)
        },
    effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
        unlocked(){
            return hasUpgrade(this.layer,21)
        },
    },
    23: {
    title: "Dyed oil.",
    description: "Dye boost oil.",
    cost: new Decimal(750),
    effect() {
        return player[this.layer].points.add(1).pow(0.25)
        },
    effectDisplay() { return format(upgradeEffect(this.layer, this.id))+"x" },
        unlocked(){
            return hasUpgrade(this.layer,22)
        },
    },
    24: {
    title: "Dyed Refined Oil.",
    description: "Dye boost Refined Oil.",
    cost: new Decimal(1000),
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
    cost: new Decimal(2500),
        unlocked(){
            return hasUpgrade(this.layer,24)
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
            return new Decimal(1.5).pow(x)
        },
        display() { 
            let amount = getBuyableAmount(this.layer, this.id)
            return "Multiplies oil gain by 1.5x per level.<br>" +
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
    type: "normal",
    exponent: 0.2,
    startData() { return { unlocked: true, points: new Decimal(0) } },
    hotkeys: [
        {key: "R", description: "R: Reset for Red Dye", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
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
    type: "normal",
    exponent: 0.2,
    startData() { return { unlocked: true, points: new Decimal(0) } },
    hotkeys: [
        {key: "y", description: "y: Reset for Yellow Dye", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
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
    title: "Yellow dye.",
    description: "x2 dye.",
    cost: new Decimal(1),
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
    type: "normal",
    exponent: 0.2,
    startData() { return { unlocked: true, points: new Decimal(0) } },
    hotkeys: [
        {key: "b", description: "b: Reset for Blue Dye", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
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
    title: "Blue dye.",
    description: "x2 dye.",
    cost: new Decimal(1),
    },
},
})