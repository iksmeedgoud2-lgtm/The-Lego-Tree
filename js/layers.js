function getHubGlowColor(subLayers) {
    for (let sub of subLayers) {
        let id = sub.id;
        let currentPoints = player[id].points;
        let gain = canReset(id) ? tmp[id].resetGain : new Decimal(0);
        let totalAfterReset = currentPoints.add(gain);

        // 1. First-time reset alert (only triggers when you have 0 of that currency)
        if (currentPoints.eq(0) && canReset(id)) {
            return sub.color;
        }

        // 2. Check upgrades (affordable right now, or affordable after resetting)
        for (let upgId in layers[id].upgrades) {
            if (isNaN(upgId)) continue;
            if (!hasUpgrade(id, upgId) && tmp[id].upgrades[upgId].unlocked) {
                let cost = tmp[id].upgrades[upgId].cost;
                if (currentPoints.gte(cost) || totalAfterReset.gte(cost)) {
                    return sub.color;
                }
            }
        }

        // 3. Check milestones (triggers only if unlocked and reset reaches the required currency)
        if (sub.milestones) {
            for (let m of sub.milestones) {
                if (!hasMilestone(id, m.id) && tmp[id].milestones[m.id].unlocked && totalAfterReset.gte(m.req)) {
                    return sub.color;
                }
            }
        }
    }
    return null;
    }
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
        if (layers[resettingLayer].row <= this.row || ["rd", "bd", "yd", "rb", "yb", "bb"].includes(resettingLayer)) return;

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
    gainMult() {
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
        if (hasUpgrade('rb', 11)) mult = mult.times(upgradeEffect('rb', 11))
        return mult
        },
    gainExp() {
        let exp = new Decimal(1)
        if (hasUpgrade('rd', 23)) exp = exp.times(1.05)
        if (hasUpgrade('rb', 15)) exp = exp.times(1.05)
        return exp
        },
    passiveGeneration() {
        if (hasMilestone('rb', 0)) return 1
        if (hasUpgrade('p', 15)) return 0.01
        return 0
        },
    row: 0, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "o", description: "o: Reset for Refined Oil", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
        ],
    layerShown(){return true},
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
        if (layers[resettingLayer].row <= this.row || ["rd", "bd", "yd", "rb", "yb", "bb"].includes(resettingLayer)) return;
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
    gainMult() {
        mult = new Decimal(1)
        if (hasUpgrade('p', 14)) mult = mult.times(2)
        if (hasUpgrade('bd', 21)) mult = mult.times(upgradeEffect('bd', 21))
        if (hasUpgrade('bb', 11)) mult = mult.times(upgradeEffect('bb', 11))
        return mult
        },
    gainExp() {
        let exp = new Decimal(1)
        if (hasUpgrade('d', 32)) exp = exp.times(1.1)
        if (hasUpgrade('r', 32)) exp = exp.times(1.1)
        if (hasUpgrade('bd', 23)) exp = exp.times(1.05)
        if (hasUpgrade('bb', 15)) exp = exp.times(1.05)
        return exp
        },
    passiveGeneration() {
        if (hasMilestone('bb', 0)) return 0.1
        return 0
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
        if (["p", "rb", "yb", "bb"].includes(resettingLayer) || layers[resettingLayer].row <= this.row) return;
        let keep = [];
        let keptUpgrades = [];
        let buyable11Amount = new Decimal(getBuyableAmount(this.layer, 11));

        if (hasMilestone("yb", 0) || (resettingLayer == "yb" && layers.yb.milestones[0].done())) {
            keptUpgrades = [...player.d.upgrades];
        } else {
            if (
                (resettingLayer == "rd" && (hasMilestone("rd", 0) || layers.rd.milestones[0].done())) ||
                (resettingLayer == "yd" && (hasMilestone("yd", 0) || layers.yd.milestones[0].done())) ||
                (resettingLayer == "bd" && (hasMilestone("bd", 0) || layers.bd.milestones[0].done()))
            ) {
                if (hasUpgrade("d", 22)) keptUpgrades.push(22);
            }

            let keepMilestone2 =
                (resettingLayer == "rd" && (hasMilestone("rd", 1) || layers.rd.milestones[1].done())) ||
                (resettingLayer == "yd" && (hasMilestone("yd", 1) || layers.yd.milestones[1].done())) ||
                (resettingLayer == "bd" && (hasMilestone("bd", 1) || layers.bd.milestones[1].done()));

            if (keepMilestone2) {
                if (hasUpgrade("d", 15)) keptUpgrades.push(15);
                if (hasUpgrade("d", 21)) keptUpgrades.push(21);
            }
        }

        let keepBuyable = hasMilestone("yb", 0) ||
            (resettingLayer == "rd" && (hasMilestone("rd", 1) || layers.rd.milestones[1].done())) ||
            (resettingLayer == "yd" && (hasMilestone("yd", 1) || layers.yd.milestones[1].done())) ||
            (resettingLayer == "bd" && (hasMilestone("bd", 1) || layers.bd.milestones[1].done()));

        layerDataReset(this.layer, keep);
        player[this.layer].upgrades.push(...keptUpgrades);

        if (keepBuyable) {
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
    automate() {
        if (hasMilestone("bb", 1) && hasUpgrade("d", 15) && tmp.d.buyables[11].canAfford) {
            setBuyableAmount("d", 11, getBuyableAmount("d", 11).add(1))
        }
        },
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
        if (hasUpgrade('yb', 11)) gain = gain.times(upgradeEffect('yb', 11))
        // exponents
        if (hasUpgrade('p', 11)) gain = gain.pow(1.2)
        if (hasMilestone('rd', 0)) gain = gain.pow(1.1)
        if (hasMilestone('yd', 0)) gain = gain.pow(1.1)
        if (hasMilestone('bd', 0)) gain = gain.pow(1.1)
        if (hasUpgrade('bd', 12)) gain = gain.pow(1.2)
        if (hasUpgrade('rd', 13)) gain = gain.pow(1.2)
        if (hasUpgrade('yd', 14)) gain = gain.pow(1.2)
        if (hasUpgrade('yd', 23)) gain = gain.pow(1.05)
        if (hasUpgrade('yb', 15)) gain = gain.pow(1.05)
        // softcap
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
            if (hasUpgrade('rb', 13)) base = base.add(0.25)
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
            if (hasUpgrade('rb', 13)) base = base.add(0.25)
            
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
        ["display-text", function() {
            return `You have <span style="color:#ff4444; font-weight:bold;">${formatWhole(player.rd.points)}</span> Red Dye, ` +
                   `<span style="color:#eeff35; font-weight:bold;">${formatWhole(player.yd.points)}</span> Yellow Dye, and ` +
                   `<span style="color:#491ef8; font-weight:bold;">${formatWhole(player.bd.points)}</span> Blue Dye.`
        }],
        "blank",
        ["tree", [
            ["rd", "yd", "bd"],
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
        return layers.c.glowColor() !== "#e7dbd6"
    },
    glowColor() {
        return getHubGlowColor([
            { id: "rd", color: "#ff4444", milestones: [{ id: 0, req: 2 }, { id: 1, req: 10 }] },
            { id: "yd", color: "#eeff35", milestones: [{ id: 0, req: 2 }, { id: 1, req: 10 }] },
            { id: "bd", color: "#491ef8", milestones: [{ id: 0, req: 2 }, { id: 1, req: 10 }] },
        ]) || "#e7dbd6"
    },
    })
addLayer("rd", {
    name: "Red Dye",
    symbol: "RD",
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
    doReset(resettingLayer) {
        if (layers[resettingLayer].row <= this.row || ["rb", "yb", "bb"].includes(resettingLayer)) return;
        layerDataReset(this.layer);
        },
    gainMult() {
        let mult = new Decimal(1)
        if (hasUpgrade('rd', 22)) mult = mult.times(10)
        if (hasUpgrade('yb', 13)) mult = mult.times(3)
        if (hasUpgrade('rb', 14)) mult = mult.times(upgradeEffect('rb', 14))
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
    passiveGeneration() {
        if (hasMilestone('rb', 1)) return 0.1
        return 0
        },
    startData() { return { unlocked: true, points: new Decimal(0) } },
    hotkeys: [
        {key: "r", 
        description: "r: Reset for Red Dye",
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
    title: "Bricks",
    description: "Unlock Colored Bricks when you have all the other 'bricks' upgrades.",
    cost: new Decimal(25e4),
    unlocked() { return hasUpgrade(this.layer, 24) },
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
        unlocked() { return hasMilestone(this.layer, 0) },
    },
    },
    })
addLayer("yd", {
    name: "Yellow Dye",
    symbol: "YD",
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
    doReset(resettingLayer) {
        if (layers[resettingLayer].row <= this.row || ["rb", "yb", "bb"].includes(resettingLayer)) return;
        layerDataReset(this.layer);
        },
    gainMult() {
        let mult = new Decimal(1)
        if (hasUpgrade('yd', 22)) mult = mult.times(10)
        if (hasUpgrade('yb', 13)) mult = mult.times(3)
        if (hasUpgrade('yb', 14)) mult = mult.times(upgradeEffect('yb', 14))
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
    passiveGeneration() {
        if (hasMilestone('yb', 1)) return 0.1
        return 0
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
    title: "Bricks",
    description: "Unlock Colored Bricks when you have all the other 'bricks' upgrades.",
    cost: new Decimal(25e4),
    unlocked() { return hasUpgrade(this.layer, 24) },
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
        unlocked() { return hasMilestone(this.layer, 0) },
    },
    },
    })
addLayer("bd", {
    name: "Blue Dye",
    symbol: "BD",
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
    doReset(resettingLayer) {
        if (layers[resettingLayer].row <= this.row || ["rb", "yb", "bb"].includes(resettingLayer)) return;
        layerDataReset(this.layer);
        },
    gainMult() {
        let mult = new Decimal(1)
        if (hasUpgrade('bd', 22)) mult = mult.times(10)
        if (hasUpgrade('yb', 13)) mult = mult.times(3)
        if (hasUpgrade('bb', 14)) mult = mult.times(upgradeEffect('bb', 14))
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
    passiveGeneration() {
        if (hasMilestone('bb', 2)) return 0.1
        return 0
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
    title: "Bricks",
    description: "Unlock Colored Bricks when you have all the other 'bricks' upgrades.",
    cost: new Decimal(25e4),
    unlocked() { return hasUpgrade(this.layer, 24) },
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
        unlocked() { return hasMilestone(this.layer, 0) },
    },
    },
    })

addLayer("b", {
    name: "Bricks",
    symbol: "B",
    tooltip() { return "Colored Bricks" },
    position: 0,
    startData() { return {
        unlocked: false,
        points: new Decimal(0),
        }},
    update(diff) {
        if (hasUpgrade("rd", 25) && hasUpgrade("yd", 25) && hasUpgrade("bd", 25)) {
            player[this.layer].unlocked = true
        }
        },
    branches: ["p", "c"],
    color: "#d92323",
    type: "none",
    row: 2,
    layerShown() {
        return player[this.layer].unlocked
        },
    tabFormat: [
        ["display-text", function() {
            return `You have <span style="color:#ff4444; font-weight:bold;">${formatWhole(player.rb.points)}</span> Red Bricks, ` +
                   `<span style="color:#eeff35; font-weight:bold;">${formatWhole(player.yb.points)}</span> Yellow Bricks, and ` +
                   `<span style="color:#491ef8; font-weight:bold;">${formatWhole(player.bb.points)}</span> Blue Bricks.<br>` +
                   `Current Plastic: <span style="color:#e5642c; font-weight:bold;">${format(player.p.points)}</span>`
        }],
        "blank",
        ["tree", [
            ["rb", "yb", "bb"],
        ]]
        ],
    shouldNotify() {
        return layers.b.glowColor() !== "#d92323"
        },
    glowColor() {
        return getHubGlowColor([
            { id: "rb", color: "#ff4444", milestones: [{ id: 0, req: 1 }, { id: 1, req: 5 }] },
            { id: "yb", color: "#eeff35", milestones: [{ id: 0, req: 1 }, { id: 1, req: 5 }] },
            { id: "bb", color: "#491ef8", milestones: [{ id: 0, req: 1 }, { id: 1, req: 3 }, { id: 2, req: 5 }] },
        ]) || "#d92323"
        },
        })
addLayer("rb", {
    name: "Red Bricks",
    symbol: "RB",
    returnTab: "b",
    color: "#ff4444",
    resource: "red bricks",
    row: 3,
    baseResource: "plastic",
    requires() {
        let req = new Decimal(5e11)
        if (hasUpgrade(this.layer, 12)) req = req.div(5)
        return req
        },
    type: "normal",
    exponent: 0.15,
    maxPlasticFromDye() {
        // Linear scaling instead of .pow(2) so excess dye doesn't explode plastic usage
        return player.rd.points.div(5e5).times(5e11)
        },
    baseAmount() {
        return player.p.points.min(layers[this.layer].maxPlasticFromDye())
        },
    dyeCost() {
        return tmp[this.layer].baseAmount.div(5e11).max(1).times(5e5)
        },
    canReset() {
        return player.b.unlocked && player.p.points.gte(tmp[this.layer].requires) && player.rd.points.gte(5e5)
        },
    prestigeButtonText() {
        let gain = tmp[this.layer].resetGain
        let nextAt = tmp[this.layer].nextAt
        let capped = player.p.points.gt(layers[this.layer].maxPlasticFromDye()) ? " (Capped by Red Dye!)" : ""
        return "Reset for <b>+" + formatWhole(gain) + "</b> " + this.resource + "<br>" +
               "Requires: " + format(tmp[this.layer].requires) + " plastic & 5e5 red dye<br>" +
               "Using: " + format(tmp[this.layer].baseAmount) + " plastic & " + format(layers[this.layer].dyeCost()) + " red dye" + capped + "<br>" +
               "Next brick at " + format(nextAt) + " effective plastic"
        },
    onPrestige(gain) {
        let usedPlastic = layers[this.layer].baseAmount()
        let usedDye = layers[this.layer].dyeCost()
        player.p.points = player.p.points.sub(usedPlastic).max(0)
        player.rd.points = player.rd.points.sub(usedDye).max(0)
        },
    softcap: new Decimal(10), // Kicks in much earlier (was 1000)
    softcapPower: new Decimal(0.25),
    gainMult() {
        let mult = new Decimal(1)
        if (hasUpgrade('bb', 13)) mult = mult.times(1.5)
        return mult
        },
    gainExp() {
        let exp = new Decimal(1)
        return exp
        },
    startData() { return { unlocked: true, points: new Decimal(0) } },
    hotkeys: [
        {
            key: "R",
            description: "shift+r: Reset for Red Bricks",
            onPress() { if (canReset(this.layer)) doReset(this.layer) },
            unlocked() { return player.b.unlocked },
        },
        ],
    unlocked() { return player.b.unlocked },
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
    upgrades: {
        11: {
            title: "Redfined brick oil",
            description: "Multiply Refined Oil based on Red Bricks.",
            cost: new Decimal(1),
            effect() {
                return player[this.layer].points.add(1).pow(1.5)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
        },
        12: {
            title: "More Red Bricks",
            description: "Divide plastic requirement for Red Bricks by 5.",
            cost: new Decimal(2),
            unlocked() { return hasUpgrade(this.layer, 11) },
        },
        13: {
            title: "Strongest buyable",
            description: "+0.25 to 'Boost Oil' buyables base.",
            cost: new Decimal(4),
            unlocked() { return hasUpgrade(this.layer, 12) },
        },
        14: {
            title: "Red bricks dye",
            description: "Red Bricks boost Red dye.",
            cost: new Decimal(8),
            unlocked() { return hasUpgrade(this.layer, 13) },
            effect() {
                return player[this.layer].points.add(1).pow(0.8)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
        },
        15: {
            title: "Red Brick Oil soup",
            description: "^1.05 to Oil and Refined Oil",
            cost: new Decimal(15),
            unlocked() { return hasUpgrade(this.layer, 14) },
        },
        },
    milestones: {
        0: {
            requirementDescription: "Get 1 Red Brick",
            effectDescription: "Gain 100% of Refined Oil per second.",
            done() { return player.rb.points.gte(1) },
        },
        1: {
            requirementDescription: "Get 5 Red Bricks",
            effectDescription: "Gain 10% of Red Dye per second.",
            done() { return player.rb.points.gte(5) },
            unlocked() { return hasMilestone(this.layer, 0) },
        },
        },
        })

addLayer("yb", {
    name: "Yellow Bricks",
    symbol: "YB",
    returnTab: "b",
    color: "#eeff35",
    resource: "yellow bricks",
    row: 3,
    baseResource: "plastic",
    requires() {
        let req = new Decimal(5e11)
        if (hasUpgrade(this.layer, 12)) req = req.div(5)
        return req
        },
    type: "normal",
    exponent: 0.15,
    maxPlasticFromDye() {
        // Linear scaling instead of .pow(2) so excess dye doesn't explode plastic usage
        return player.yd.points.div(5e5).times(5e11)
        },
    baseAmount() {
        return player.p.points.min(layers[this.layer].maxPlasticFromDye())
        },
    dyeCost() {
        return tmp[this.layer].baseAmount.div(5e11).max(1).times(5e5)
        },
    canReset() {
        return player.b.unlocked && player.p.points.gte(tmp[this.layer].requires) && player.yd.points.gte(5e5)
        },
    prestigeButtonText() {
        let gain = tmp[this.layer].resetGain
        let nextAt = tmp[this.layer].nextAt
        let capped = player.p.points.gt(layers[this.layer].maxPlasticFromDye()) ? " (Capped by Yellow Dye!)" : ""
        return "Reset for <b>+" + formatWhole(gain) + "</b> " + this.resource + "<br>" +
               "Requires: " + format(tmp[this.layer].requires) + " plastic & 5e5 Yellow dye<br>" +
               "Using: " + format(tmp[this.layer].baseAmount) + " plastic & " + format(layers[this.layer].dyeCost()) + " Yellow dye" + capped + "<br>" +
               "Next brick at " + format(nextAt) + " effective plastic"
        },
    onPrestige(gain) {
        let usedPlastic = layers[this.layer].baseAmount()
        let usedDye = layers[this.layer].dyeCost()
        player.p.points = player.p.points.sub(usedPlastic).max(0)
        player.yd.points = player.yd.points.sub(usedDye).max(0)
        },
    softcap: new Decimal(10), // Kicks in much earlier (was 1000)
    softcapPower: new Decimal(0.25),
    gainMult() {
        let mult = new Decimal(1)
        if (hasUpgrade('bb', 13)) mult = mult.times(1.5)
        return mult
        },
    gainExp() {
        let exp = new Decimal(1)
        return exp
        },
    startData() { return { unlocked: true, points: new Decimal(0) } },
    hotkeys: [
        {
            key: "Y",
            description: "shift+y: Reset for Yellow Bricks",
            onPress() { if (canReset(this.layer)) doReset(this.layer) },
            unlocked() { return player.b.unlocked },
        },
        ],
    unlocked() { return player.b.unlocked },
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
    upgrades: {
        11: {
            title: "Yellow Brick dye",
            description: "Multiply Dye based on Yellow Bricks.",
            cost: new Decimal(1),
            effect() {
                return player[this.layer].points.add(1).pow(1.5)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
        },
        12: {
            title: "More Yellow Bricks",
            description: "Divide plastic requirement for Yellow Bricks by 5.",
            cost: new Decimal(2),
            unlocked() { return hasUpgrade(this.layer, 11) },
        },
        13: {
            title: "RBY",
            description: "x3 Red, Blue and Yellow dye.",
            cost: new Decimal(4),
            unlocked() { return hasUpgrade(this.layer, 12) },
        },
        14: {
            title: "Yellow bricks dye",
            description: "Yellow Bricks boost Yellow dye.",
            cost: new Decimal(8),
            unlocked() { return hasUpgrade(this.layer, 13) },
            effect() {
                return player[this.layer].points.add(1).pow(0.8)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
        },
        15: {
            title: "Yellow Brick Dye soup?",
            description: "^1.05 to Dye.",
            cost: new Decimal(15),
            unlocked() { return hasUpgrade(this.layer, 14) },
        },
        },
    milestones: {
        0: {
            requirementDescription: "Get 1 Yellow Brick",
            effectDescription: "Keep Dye upgrades and Buyable levels.",
            done() { return player.yb.points.gte(1) },
        },
        1: {
            requirementDescription: "Get 5 Yellow Bricks",
            effectDescription: "Gain 10% of Yellow Dye per second.",
            done() { return player.yb.points.gte(5) },
            unlocked() { return hasMilestone(this.layer, 0) },
        },
        },
        })

addLayer("bb", {
    name: "Blue Bricks",
    symbol: "BB",
    returnTab: "b",
    color: "#491ef8",
    resource: "blue bricks",
    row: 3,
    baseResource: "plastic",
    requires() {
        let req = new Decimal(5e11)
        if (hasUpgrade(this.layer, 12)) req = req.div(5)
        return req
        },
    type: "normal",
    exponent: 0.15,
    maxPlasticFromDye() {
        // Linear scaling instead of .pow(2) so excess dye doesn't explode plastic usage
        return player.bd.points.div(5e5).times(5e11)
        },
    baseAmount() {
        return player.p.points.min(layers[this.layer].maxPlasticFromDye())
        },
    dyeCost() {
        return tmp[this.layer].baseAmount.div(5e11).max(1).times(5e5)
        },
    canReset() {
        return player.b.unlocked && player.p.points.gte(tmp[this.layer].requires) && player.bd.points.gte(5e5)
        },
    prestigeButtonText() {
        let gain = tmp[this.layer].resetGain
        let nextAt = tmp[this.layer].nextAt
        let capped = player.p.points.gt(layers[this.layer].maxPlasticFromDye()) ? " (Capped by Blue Dye!)" : ""
        return "Reset for <b>+" + formatWhole(gain) + "</b> " + this.resource + "<br>" +
               "Requires: " + format(tmp[this.layer].requires) + " plastic & 5e5 Blue dye<br>" +
               "Using: " + format(tmp[this.layer].baseAmount) + " plastic & " + format(layers[this.layer].dyeCost()) + " Blue dye" + capped + "<br>" +
               "Next brick at " + format(nextAt) + " effective plastic"
        },
    onPrestige(gain) {
        let usedPlastic = layers[this.layer].baseAmount()
        let usedDye = layers[this.layer].dyeCost()
        player.p.points = player.p.points.sub(usedPlastic).max(0)
        player.bd.points = player.bd.points.sub(usedDye).max(0)
        },
    softcap: new Decimal(10), // Kicks in much earlier (was 1000)
    softcapPower: new Decimal(0.25),
    gainMult() {
        let mult = new Decimal(1)
        if (hasUpgrade('bb', 13)) mult = mult.times(1.5)
        return mult
        },
    gainExp() {
        let exp = new Decimal(1)
        return exp
        },
    startData() { return { unlocked: true, points: new Decimal(0) } },
    hotkeys: [
        {
            key: "B",
            description: "shift+b: Reset for Blue Bricks",
            onPress() { if (canReset(this.layer)) doReset(this.layer) },
            unlocked() { return player.b.unlocked },
        },
        ],
    unlocked() { return player.b.unlocked },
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
    upgrades: {
        11: {
            title: "Blue Brick Plastic",
            description: "Multiply Plastic based on Blue Bricks.",
            cost: new Decimal(1),
            effect() {
                return player[this.layer].points.add(1).pow(1.2)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
        },
        12: {
            title: "More Blue Bricks",
            description: "Divide plastic requirement for Blue Bricks by 5.",
            cost: new Decimal(2),
            unlocked() { return hasUpgrade(this.layer, 11) },
        },
        13: {
            title: "RYB Bricks",
            description: "x1.5 Red, Yellow and Blue Bricks.",
            cost: new Decimal(4),
            unlocked() { return hasUpgrade(this.layer, 12) },
        },
        14: {
            title: "Blue bricks dye",
            description: "Blue Bricks boost Blue dye.",
            cost: new Decimal(8),
            unlocked() { return hasUpgrade(this.layer, 13) },
            effect() {
                return player[this.layer].points.add(1).pow(0.8)
            },
            effectDisplay() { return format(upgradeEffect(this.layer, this.id)) + "x" },
        },
        15: {
            title: "Blue Brick Plastic soup",
            description: "^1.05 to Plastic.",
            cost: new Decimal(15),
            unlocked() { return hasUpgrade(this.layer, 14) },
        },
        },
    milestones: {
        0: {
            requirementDescription: "Get 1 Blue Brick",
            effectDescription: "Gain 10% of Plastic per second.",
            done() { return player.bb.points.gte(1) },
        },
        1: {
            requirementDescription: "Get 3 Blue Bricks",
            effectDescription: "Auto-buy 'Boost Oil' without spending Dye.",
            done() { return player.bb.points.gte(3) },
            unlocked() { return hasMilestone(this.layer, 0) },
        },
        2: {
            requirementDescription: "Get 5 Blue Bricks",
            effectDescription: "Gain 10% of Blue Dye per second.",
            done() { return player.bb.points.gte(5) },
            unlocked() { return hasMilestone(this.layer, 1) },
        },
        },
        })