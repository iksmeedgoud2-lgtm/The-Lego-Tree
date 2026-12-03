addLayer("p", {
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
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        if (hasUpgrade('p', 22)) mult = mult.times(upgradeEffect('p', 22))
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
            return hasUpgrade(this.layer,11)
        },
    },
    13:{
    title: "Faster pumjacks.",
    description: "x2 oil/s.",
    cost: new Decimal(5),
        unlocked(){
            return hasUpgrade(this.layer,12)
        },
    },
    14:{
    title: "Even faster pumjacks.",
    description: "x2 oil/s again.",
    cost: new Decimal(10),
        unlocked(){
            return hasUpgrade(this.layer,13)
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
            return hasUpgrade(this.layer,14)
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
            return hasUpgrade(this.layer,21)
        },
    },
    23:{
    title: "Faster^2 pumpjacks.",
    description: "^1.1 oil production.",
    cost: new Decimal(200),
        unlocked(){
            return hasUpgrade(this.layer,22)
        },
    },
    24:{
    title: "New layer?",
    description: "Unlock a new layer.",
    cost: new Decimal(1000),
    onPurchase() {
            player.l.unlocked = true
        },
        unlocked(){
            return hasUpgrade(this.layer,23)
        },
    },
},
}),

addLayer("l", {
    name: "Lego Bricks", // This is optional, only used in a few places, If absent it just uses the layer id.
    symbol: "L", // This appears on the layer's node. Default is the id with the first letter capitalized
    position: 0, // Horizontal position within a row. By default it uses the layer id and sorts in alphabetical order
    startData() { return {
        unlocked: false,
		points: new Decimal(0),
    }},
    branches: ["p"],
    color: "#e5642c",
    requires: new Decimal(1000), // Can be a function that takes requirement increases into account
    resource: "Lego Bricks", // Name of prestige currency
    baseResource: "Refined Oil", // Name of resource prestige is based on
    baseAmount() {return player.p.points}, // Get the current amount of baseResource
    type: "normal", // normal: cost to gain currency depends on amount gained. static: cost depends on how much you already have
    exponent: 0.5, // Prestige currency exponent
    gainMult() { // Calculate the multiplier for main currency from bonuses
        mult = new Decimal(1)
        return mult
    },
    gainExp() { // Calculate the exponent on main currency from bonuses
        return new Decimal(1)
    },
    row: 1, // Row the layer is in on the tree (0 is the first row)
    hotkeys: [
        {key: "l", description: "l: Reset for Lego Bricks", onPress(){if (canReset(this.layer)) doReset(this.layer)}},
    ],
    layerShown(){
        return hasUpgrade("p", 24) || player[this.layer].unlocked 
    },
    canReset() { 
        return hasUpgrade("p", 24) && tmp[this.layer].baseAmount.gte(tmp[this.layer].requires) 
    },

})