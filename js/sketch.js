// tracking mouse positions
let container, widthQuads, heightQuads, quad;

// shared mode variables and data
let forceSim; 
let nodes, links_annotated;
let edge_data, bundled;

// per-mode behavior 
let mode;
let forceNames = [];
let modeFrameCount = 0;

// time mode
let timeScaleX;

// relation mode
let relationalEntity;
let cutting;
let cuttingSentiment;

// sentiment modes
let sentiment;
const allSentiments = ["happiness", "sadness", "apprehension", "anger", "confusion"];
const attractSentiments = ["happiness", "sadness", "anger"]
let sentimentGroupX; 
let sentimentGroupY;
let currSwitch = 1;

let backgroundColor;
let edgeColor;
let textColor;
let blendFont;

async function setup() {


  // determine sizing 
  container = document.getElementById("canvas-container");
  let cnv = createCanvas(container.clientWidth, container.clientHeight);
  cnv.parent(container);
  setQuads();

  // load in data;
  let data = await d3.csv('../data/barb_annotated.csv');
  blendFont = await loadFont("../assets/fonts/Blend Serif.otf");

  // nodes, links, sim
  nodes = data.map((d) => new Dream(d));
  links_annotated = addLinks(nodes);
  forceSim = d3.forceSimulation(nodes);

  // relative scale for time
  timeScaleX = d3.scaleLinear()
  .domain([d3.min(nodes, n => int(n.id)), d3.max(nodes, n => int(n.id))])
  .range([-width/2, width/2]);


//   nodes.forEach((n) => n.fx = timeScaleX(int(n.id)));

  backgroundColor = '#fdfaf7';
  textColor = '#7ab57a';
  edgeColor = '#ae80e1';
  textAlign(CENTER, CENTER);
  pixelDensity(1);

}

function draw() {

   textColor = color(textColor);
   textColor.setAlpha(120);

  // apply current forces
  quad = checkQuad();
  switch (quad){
    case 1:
        if(mode != 'relation'){
            modeFrameCount = 0;
            mode = 'relation';
        }
        else {
            modeFrameCount++;
        }
        break;
    case 2:
        if(mode != 'sentiment'){
            modeFrameCount = 0;
            mode = 'sentiment';
        }
        else {
            modeFrameCount++;
        }
        break;
    case 3:
         if(mode != 'discombobulation'){
            modeFrameCount = 0;
            mode = 'discombobulation';
        }
        else {
            modeFrameCount++;
        }
        break;
    default:
        if(mode != 'time'){
            modeFrameCount = 0;
            mode = 'time';
        }
        else {
            modeFrameCount++;
        }
        break;
    }
    // console.log(mode);

    /** TIME **/
    if(mode == 'time' &  modeFrameCount == 0) {
            modeFrameCount = 0;
            clearForces();
            forceSim.force("x", d3.forceX(d => timeScaleX(int(d.id))).strength(.8))
            .force("y", d3.forceY(0).strength(.005))
            .force("collide", d3.forceCollide(d => d.r).strength(.8))
            .force("boundary", forceBoundary(-width/2+25, -height/2+(height*.15), width/2-25, height/2-25).strength(.01));
            forceNames.push("x", "y", "collide", "boundary");
            forceSim.alpha(.1).restart();
            mode = 'time';
        }

    /** RELATION */
        if(mode == 'relation'){
            if(modeFrameCount == 0){
            unfixNodes();
            clearForces();
             forceSim.force("radial", d3.forceRadial(Math.min(width,height), 0, 0).strength(.5))
              .force("x", d3.forceX(0).strength(.0005))
              .force("y", d3.forceY(0).strength(.0005))
              .force("collide", d3.forceCollide(d => d.r * .3).strength(.4))
              .force("boundary", forceBoundary(-width/2+25, -height/2+25, width/2-25, height/2-25).strength(.6));
            forceNames.push("radial", "x", "y", "collide", "boundary");
            forceSim.alpha(.1).restart();
            }
            else if(modeFrameCount > 10 && modeFrameCount % 20 == 0) {
                clearForces();
                relationalEntity = random(Object.keys(links_annotated)); 
                forceSim.force("link", d3.forceLink(links_annotated[relationalEntity]).id(d => d.id).strength(.5))
                .force("radial", d3.forceRadial(Math.min(width,height)*2, 0, 0).strength(d => d.entities.includes(relationalEntity)? .01: .45))
                .force("collide", d3.forceCollide(d => d.entities.includes(relationalEntity)? d.r * .1 : d.r * .4).strength(.4))
                .force("x1", d3.forceX(d => -d.x).strength(d => d.entities.includes(relationalEntity)? .7: 0.2))
                .force("y1", d3.forceY(d => -d.y).strength(d => d.entities.includes(relationalEntity)? .4: 0.2))
                .force("y2", d3.forceY(0).strength(d => d.entities.includes(relationalEntity)? .01: .4))
                .force("x2", d3.forceX(0).strength(d => d.entities.includes(relationalEntity)? .01: .7))
                .force("boundary", forceBoundary(-width/2+25,  -height/2+25, width/2-25, height/2-25).strength(.9));
                forceNames.push("link", "radial", "collide", "x1", "y1", "x2", "y2");
                forceSim.alpha(.05).restart();
            } 
        }

  
    /** SENTIMENT -- BY DOMINANT */
    if(mode == 'sentiment') {    
        if(modeFrameCount == 0){
            unfixNodes();
            clearForces(); 
            sentiment = random(allSentiments);
            forceSim.force("many", d3.forceManyBody().strength(d => d.sentiment == sentiment ? 5: -30))
            .force("x", d3.forceX(0).strength(d => d.sentiment == sentiment ? .5: .08))
            .force("y", d3.forceY(0).strength(d => d.sentiment == sentiment ? .5: .08))
            .force("collide", d3.forceCollide(d => d.sentiment == sentiment ? d.r * .2 : d.r * .5).strength(.5))
            .force("boundary", forceBoundary(-width/2+25, -height/2+(height*.25), width/2-25, height/2).strength(.01));
            forceNames.push("collide", "many", "x", "y", "boundary");
            forceSim.alpha(.05).restart();
            mode = 'sentiment';
        }
        else if(modeFrameCount > 10 && modeFrameCount % 20 == 0) {
                sentiment = random(allSentiments);
                forceSim.force("many", d3.forceManyBody().strength(d => d.sentiment == sentiment ? 5: -30))
                .force("x", d3.forceX(0).strength(d => d.sentiment == sentiment ? .3: .08))
                .force("y", d3.forceY(0).strength(d => d.sentiment == sentiment ? .3: .08))
                .force("collide", d3.forceCollide(d => d.sentiment == sentiment ? d.r * .2 : d.r * .5).strength(.4));
                forceSim.alpha(.8).restart();
            }
    }

    /** SENTIMENT - BY ATTRACT AND REPEL **/
    if(mode == 'discombobulation') {
        
        let randSent = allSentiments.toSorted(() => Math.random() -.5);
        
        if(modeFrameCount == 0){

            sentimentGroupX = d3.scaleBand()
            .domain(randSent)
            .range([-width/2, width/2]);

            sentimentGroupY = d3.scaleBand()
            .domain(randSent)
            .range([-height/2, height/2]);

            unfixNodes();
            clearForces(); 
            
            forceSim
            .force("x", d3.forceX(d => sentimentGroupX(d.sentiment)+ sentimentGroupX.bandwidth() / 2).strength(.05))
            .force("y", d3.forceY(0).strength(.05))
            .force("collide", d3.forceCollide(d => d.r * .3 * d.strength).strength(.3))
            .force("radial", forceRadialPerNode(
                d => sentimentGroupX.bandwidth() * (.3 + .15 * d.strength),
                d => sentimentGroupX(d.sentiment)+ sentimentGroupX.bandwidth()/2, 
                d => 0,
                .99))
            
            forceNames.push("collide", "x", "y", "radial");
            forceSim.alpha(.05).restart();
            mode = 'discombobulation';
        }
        else if(modeFrameCount == 20){

            sentimentGroupX = d3.scaleBand()
            .domain(randSent)
            .range([-width/2, width/2]);

            sentimentGroupY = d3.scaleBand()
            .domain(randSent)
            .range([-height/2, height/2]);
            currSwitch *= -1;
            modeFrameCount -=19; 
        }
        if(modeFrameCount == 1 & currSwitch == 1 ){
            forceSim.force("x", d3.forceX(0).strength(.05))
            .force("y", d3.forceY(d => sentimentGroupY(d.sentiment)+ sentimentGroupY.bandwidth() / 2).strength(.05))
            .force("radial", forceRadialPerNode(
                d => sentimentGroupY.bandwidth() * (.3 + .15 * d.strength) , 
                d => 0, 
                d => sentimentGroupY(d.sentiment)+ sentimentGroupY.bandwidth()/2,
                .99))
                forceSim.alpha(.1).restart();
        }
        else if (modeFrameCount == 1 & currSwitch == -1) {
            forceSim.force("x", d3.forceX(d => sentimentGroupX(d.sentiment)+ sentimentGroupX.bandwidth() / 2).strength(.05))
            .force("y", d3.forceY(0).strength(.05))
            .force("radial", forceRadialPerNode(
                d => sentimentGroupX.bandwidth() * (.3 + .15 * d.strength), 
                d => sentimentGroupX(d.sentiment)+ sentimentGroupX.bandwidth()/2, 
                d => 0,
                .99))
                forceSim.alpha(.1).restart();
        }
    }

    
  blendMode(BLEND);
  background(color(backgroundColor));

  nodes.forEach((n) => {n.updateColorFactor()});

  if (["sentiment", "relation"].includes(mode)){
    addText(mode);
  }

  drawCircles();

}

function addText(m){
    if (m == 'relation' & modeFrameCount > 10){
        if (modeFrameCount % 20 == 0) {
            currentRelationalNodes = nodes.filter(n => n.entities.includes(relationalEntity));
            let rando = random(currentRelationalNodes);
            let randoText = rando.text;
            let regex = new RegExp(`(?:[\\w'-]+\\W+){0,7}\\b${relationalEntity}\\b(?:\\W+[\\w'-]+){0,7}`, 'gi');
            cutting = randoText.match(regex);
            cuttingSentiment = rando.sentiment;
        }
        if (modeFrameCount >= 20){
            push();
            textFont(blendFont);
            textSize(Math.min(width, height)*.03);
            let sentimentColor = color(Dream.gradientMap()[cuttingSentiment].fromColor);
            sentimentColor.setAlpha(120);
            fill(sentimentColor)
            text("..." + cutting[0] + "...", width/2, height/2);
            pop();
        }  
    }
    else if (m == 'sentiment' & modeFrameCount > 10) {
        if (modeFrameCount % 20 == 0) {
            currentSentimentNodes = nodes.filter(n => n.sentiment == sentiment);
            let rando = random(currentSentimentNodes);
            let randoText = rando.text;
            let regex = /^\s*(\S+(?:\s+\S+){0,20})/;
            cutting = randoText.match(regex);
            cuttingSentiment = rando.sentiment;
        }
        if (modeFrameCount >= 20){
            push();
            textFont(blendFont);
            textSize(Math.min(width, height)*.025);
            let sentimentColor = color(Dream.gradientMap()[cuttingSentiment].fromColor);
            sentimentColor.setAlpha(120);
            fill(sentimentColor);
            text(cutting[0] + "...", width/2, height/6);

            pop();
        }  
    }
}

function drawCircles() {
  // blendMode(BURN);
  noStroke();
  nodes.forEach((n) => { 
    let {startColor, endColor} = n.currentLerp();
    let radius = mode == 'relation'? n.r *.8 : mode == 'discombobulation'? n.r * .8 : n.r;
    radialGradient(n.x ?? random(-width/2, width/2), n.y ?? random(-height/2, height/2), radius, startColor, endColor);
  });

}

function radialGradient(x, y, radius, fromColor, toColor) {
  push();
  translate(width/2, height/2);
  for (let r=radius; r > 0; r-=3) {
    if (r <= radius/15) {
      blendMode(BLEND);
    }
    else {
      blendMode(DARKEST);
    }
    inter = paletteLerp([[color(backgroundColor), 0.0], [fromColor, .17], [toColor, 0.3], [color(backgroundColor), 1.0]], r/radius);
    inter.setAlpha(150-r);
    fill(inter);
    circle(constrain(x, -width/2+radius, width/2-radius), constrain(y, -height/2+radius, height/2-radius), r); 
  }
  pop();
}

function addLinks(n) {
    // let links = {};
    let links_annotated = {};
    let currLink; 
    let currentEntities;
    let possibleEntities;
    let common; 

    for (dream of n) {
        currentEntities = dream.entities;
        if (currentEntities.length !=0){
             for (possible of n) {
                possibleEntities = new Set(possible.entities);
                if (dream.id < possible.id) {
                    common = currentEntities.filter(item => possibleEntities.has(item));
                    if (common.slice(0) != ''){
                        currLink =  {
                            'source': dream.id,
                            'target': possible.id
                        };
                        // keep tally of link types
                        common.forEach((name) => {
                            if (!links_annotated[name]) {
                                links_annotated[name] = [currLink];
                            }
                            else {
                                links_annotated[name].push(currLink);
                            }
                        });
                    }
                }
             }
        }
        
    }
    return links_annotated; 
}

function windowResized() {
    resizeCanvas(container.clientWidth, container.clientHeight);
    setQuads();
}

/**  CUSTOM FORCE **/
function forceRadialPerNode(radius, cx, cy, strength){
    let nodes;
    function force(alpha) {
        for (const d of nodes){
            const dx = d.x - cx(d) || 1e-6;
            const dy = d.y - cy(d) || 1e-6;
            const r = Math.hypot(dx, dy);
            const k = (radius(d) - r) * strength * alpha / r;
            d.vx += dx * k;
            d.vy += dy * k;
        }
    }
   force.initialize = n => nodes = n;
  return force;
}

/** CHECKS FOR MODE CHANGES  **/
function setQuads() {
    widthQuads = [1, 2, 3, 4].map(k => k * width / 4);
    heightQuads = [1, 2].map(k => k * height / 2);
}

function checkQuad(){
    if (mouseX < 0 || mouseX > width || mouseY < 0 || mouseY > height) {
        return null;
    }
    const col = widthQuads.findIndex(edge => mouseX <= edge);
    const row = heightQuads.findIndex(edge => mouseY <= edge);
    return col /* widthQuads.length + col + 1*/;
}

function clearForces() { 
  for (const name of forceNames) {
    forceSim.force(name, null);
  }
  forceNames = []; 
}

function unfixNodes() {
    nodes.forEach((n) => {
        n.fx = null;
    });
}

/** EDGE BUNDLES -- NOT USING **/
function bundleEdges() {
    
    node_data = {};
    nodes.forEach((n) => {
        node_data[n.id]= {
            'x': n.x,
            'y': n.y
        }
    });

    // console.log(relationalEntity);
    // console.log(links_annotated);
    // console.log(links_annotated[relationalEntity]);
        
    let edgeBundle = d3.ForceEdgeBundling()
				.nodes(node_data)
				.edges(links_annotated[relationalEntity])
                .compatibility_threshold(.8)
                .iterations(40)
                .cycles(3);

    bundled = edgeBundle();

}

function drawLinks() {
    let edge = color(edgeColor);
    edge.setAlpha(40);
    if (bundled != null) {
        bundled.forEach((bundle) => {
            push();
            blendMode(BLEND);
            noFill();
            stroke(edge);
            strokeWeight(10);
            translate(width/2, height/2);
            beginShape();
                bundle.forEach((point) => splineVertex(point.x, point.y));
            endShape();
            pop();
        })
        
    }

}

