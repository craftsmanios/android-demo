var game;
var angle = 0;
var toRadians = 3.1415926 / 180;
var SCREEN_W = 310, SCREEN_H = 200;

var NUM_ASTEROIDS_PER_LEVEL = 4;

var x, y;

var bulletsArray;
var b;
var MAX_BULLETS = 4;
var numBullets = 0;

var level;
var asteroidsArray;
var a;

// array iterators
var i, j;
var xSpeed = 0, ySpeed = 0;
// should depend on level
var asteroidCount;

var spin = "none";

var drawFlame = false;

var alive;
var lives;

var maxSpeedAsteroid = 3;
var bulletSpeed = 10;

// ship is invincible for a few seconds after respond
var invincible;
var beat = true;
var blinking;

var score = 0;
var status = -1;
var DEMO_MODE = 1;

// for stars in the background
// i'm just going to use an array of positions, where stars[i] = x and stars[i+1] = y
var starsArray;
// maybe this should depend on the height and width?
var numStars = 20;

// ADD HUGE ASTEROIDS!

function asteroid() {
    this.x = Math.random()*SCREEN_W;
    this.y = Math.random()*SCREEN_H;
    this.xSpeed = Math.random()*(2*maxSpeedAsteroid) - maxSpeedAsteroid;
    this.ySpeed = Math.random()*(2*maxSpeedAsteroid) - maxSpeedAsteroid;
    this.rotationSpeed = (Math.random()*10 - 5) * toRadians;
    this.angle = 1;

    // should have functions that are determined by the size
    this.size = "huge";
    this.setSize = asteroidSetSize;
    this.draw = asteroidDrawHuge;
    this.collidesWithShip = collidesWithShipHuge;
}

function asteroidSetSize(size) {
    if (size == "big") {
        this.size = "big";
        this.draw = asteroidDrawBig;
        this.collidesWithShip = collidesWithShipBig;        
    } else if (size == "small") {
        this.size = "small";
        this.draw = asteroidDrawSmall;
        this.collidesWithShip = collidesWithShipSmall;
    } else { // size == "huge"
        this.size = "huge";
        this.draw = asteroidDrawHuge;
        this.collidesWithShip = collidesWithShipHuge;
    }
}

function asteroidDrawBig(ctx) {
    ctx.fillRect(-10, -10, 20, 20);
    ctx.strokeRect(-10, -10, 20, 20);

}

function asteroidDrawHuge(ctx) {
    ctx.fillRect(-15, -15, 30, 30);
    ctx.strokeRect(-15, -15, 30, 30);
}

function asteroidDrawSmall(ctx) {
    ctx.fillRect(-5, -5, 10, 10);
    ctx.strokeRect(-5, -5, 10, 10);
}

function blink() {
    beat = !beat;
}

function shipTip() {
    //return y - 20*Math.cos(angle);
}

function bullet() {
    this.x = 0;
    this.y = 0;
    this.xSpeed = 0;
    this.ySpeed = 0;
    this.collidesWithAsteroid = collidesWithAsteroid;
    this.fire = bulletFire;
    this.alive = false;
    // note that this lifetime is dependent upon the refresh time
    // also that it must be set in bulletFire
    this.lifeTime = 0;
    this.age = bulletAge;
    this.die = bulletDeath;
}

function bulletAge() {
    this.lifeTime--;
    if (this.lifeTime < 0) {
        this.die();
    }
}

function bulletDeath() {
    this.alive = false;
    numBullets--;
    
}

function bulletFire() {
    this.x = x + 10*Math.sin(angle);
    this.y = y - 10*Math.cos(angle);  // tip of ship is 20 above origin of ship
    this.xSpeed = bulletSpeed*Math.sin(angle);
    this.ySpeed = -bulletSpeed*Math.cos(angle);
    this.alive = true;
    this.lifeTime = 20;
    numBullets++;
}

function checkCollisions() {
    // check collisions between bullets and asteroids, and between asteroids and ship
    for (i in asteroidsArray) {
        a = asteroidsArray[i];
        if (a) {
            // collision with bullet
            for (j in bulletsArray) {
                b = bulletsArray[j];
                if (b.alive) {
                    if (b.collidesWithAsteroid(a)) {
                        b.die();
                        if (a.size == "small") {
                            asteroidsArray[i] = a = null;
                            asteroidCount--;
                        } else if (a.size == "big") {
                            a.setSize("small");
                            // create another asteroid that travels in the opposite direction
                            var ast = new asteroid();
                            ast.x = a.x;
                            ast.y = a.y;
                            ast.xSpeed = -a.xSpeed;
                            ast.ySpeed = -a.ySpeed;
                            ast.rotationSpeed = - a.rotationSpeed;
                            ast.setSize("small");
                            asteroidsArray.push(ast);
                            asteroidCount++;
                        } else if (a.size == "huge") {
                            a.setSize("big");
                            var ast = new asteroid();
                            ast.x = a.x;
                            ast.y = a.y;
                            ast.xSpeed = -a.xSpeed;
                            ast.ySpeed = -a.ySpeed;
                            ast.rotationSpeed = -a.rotationSpeed;
                            ast.setSize("big");
                            asteroidsArray.push(ast);
                            asteroidCount++;
                        }
                        scorePoints(10);
                        if (0 == asteroidCount) {
                            // you've beaten the level!
                            newLevel();
                        }
                    }
                }
            }
            // wait, what if an asteroid both collides with a bullet and collides with the ship
            if (alive && !invincible && a.collidesWithShip()) {
                if (a.size == "small") {
                    asteroidsArray[i] = a = null;
                    asteroidCount--;
                } else if (a.size == "big") {
                    // actually, should have a function for what happens when it gets hit
                    // and i'm not really sure what should happen when a bigger asteroid collides with a ship
                    a.setSize("small");
                } else {    // huge asteroid
                    a.setSize("big");
                }
                death();
                if (lives > 0 && 0 == asteroidCount) {
                    // in this case, you should set a timeout, and the new level should start
                    // just before the respawn
                    setTimeout(newLevel, 1000);
                }
            }
        }
    }

}

// part of bullet
function collidesWithAsteroid(asteroid) {
    if (asteroid.size == "small") {
        return this.x > (asteroid.x-5) && this.x < (asteroid.x+5)
            && this.y > (asteroid.y-5) && this.y < (asteroid.y+5);
    } else if (asteroid.size == "big") {
        return this.x > (asteroid.x-10) && this.x < (asteroid.x+10)
            && this.y > (asteroid.y-10) && this.y < (asteroid.y+10);
    } else if (asteroid.size == "huge") {
        return this.x > (asteroid.x-15) && this.x < (asteroid.x+15)
            && this.y > (asteroid.y-15) && this.y < (asteroid.y+15);
    }
}

// part of asteroid
function collidesWithShipBig() {
    return x > (this.x-10) && x < (this.x+10)
        && y > (this.y-10) && y < (this.y+10);
}

function collidesWithShipHuge() {
    return x > (this.x-15) && x < (this.x+15)
        && y > (this.y-15) && y < (this.y+15);
}

function collidesWithShipSmall() {
    return x > (this.x-5) && x < (this.x+5)
        && y > (this.y-5) && y < (this.y+5);
}

function death() {
    alive = false;
    lives--;
    if (lives > 0)
        window.setTimeout(newLife, 3000);
    else
        gameover();
}



function draw()
{
    var canvas = document.getElementById('canvas');
    //should i do the test to make sure we have a context?
	var context = canvas.getContext('2d');
    
    //want to erase black
    context.fillStyle = "#000000";
    context.fillRect(0, 0, SCREEN_W, SCREEN_H);
    drawStars(context);
    
    if (alive) {
        if (!invincible)
            drawShip(context, x, y);
        else {
            if (beat) {
                drawShip(context, x, y);
            }
        }
    }
    
    drawBullets(context);
    
    drawAsteroids(context);
    
    
    
}

// for the asteroids and ship, figure out how to draw black, then draw the stroke, so the stars do not
// show through
function drawAsteroids(ctx) {
    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#000000';
    
    for (i in asteroidsArray) {
        a = asteroidsArray[i];
        if (a) {
            ctx.save();
            // should have a rotation
            ctx.translate(a.x, a.y);
            ctx.rotate(a.angle);
            a.draw(ctx);
            ctx.restore();
        }
    }
}

function drawBullets(ctx) {
    ctx.fillStyle = "#FFFFFF";
    for (i in bulletsArray) {
        b = bulletsArray[i];
        if (b.alive) {
            ctx.fillRect(b.x-1, b.y-1, 2, 2);
        }
    }
}

function drawShip(ctx, x, y) {
    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#000000';
    
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0,-10);
    ctx.lineTo(5,5);
    ctx.lineTo(-5,5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (drawFlame) {
        ctx.beginPath();
        ctx.moveTo(0, 7);
        ctx.lineTo(2, 9);
        ctx.lineTo(0, 13);
        ctx.lineTo(-2, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }
    ctx.restore();
}

function drawStars(ctx) {
    ctx.fillStyle = "#FFFFFF";
    for (var k = 0; k < numStars; k += 2) {
        ctx.fillRect(starsArray[k], starsArray[k+1], 2, 2);
    }
}

function fireBullet() {
    if (numBullets < MAX_BULLETS) {
        //alert("numBullets/max is " + numBullets + "/" + MAX_BULLETS);
        for (i in bulletsArray) {
            var b = bulletsArray[i];
            if (!b.alive) {
                b.fire();
                break;
            }
        }
    }
}

function gameover() {
    if (DEMO_MODE == 1) {
        setupGame();
    } else {
        alert("GAME OVER - press '0' to restart");
        status = -1;
    }
}

function getKeyCode(e) {
    if (!e) {
        var e = window.event;
    }
    if (e.which) {
        return e.which;
    } else {
        return e.keyCode;
    }
}

function main() {
    updatePositions();
    checkCollisions();
    draw();
}

function newLevel() {
    level++;
    //alert("Level " + level);
    asteroidsArray = new Array();
    asteroidCount = NUM_ASTEROIDS_PER_LEVEL;
    for (var k = 0; k < asteroidCount; k++)
        asteroidsArray.push(new asteroid());
}

function newLife() {
    alive = true;
    x = SCREEN_W/2;
    y = SCREEN_H/2;
    xSpeed = 0;
    ySpeed = 0;
    angle = 0;
    invincible = true;
    blinking = setInterval(blink, 75);
    setTimeout(stopBlink, 1000);
}    

function scorePoints(points) {
    score += points;
}

function setup() {
    var canvas = document.getElementById('canvas');
    SCREEN_W = window.innerWidth - 20;
    SCREEN_H = window.innerHeight - 10;
    canvas.width = SCREEN_W;
    canvas.height = SCREEN_H;

    setupStars();
    setupGame();
    game = setInterval(main, 50);
}

function setupGame() {
    lives = 3;
    level = 0;
    score = 0;
    newLevel();
    newLife();
    setupBullets();
    status = 1;
}

function setupBullets() {
    bulletsArray = new Array();
    for (var k = 0; k < MAX_BULLETS; k++) {
        bulletsArray.push(new bullet());
    }
    
}

function setupStars() {
    starsArray = new Array();
    for (var k = 0; k < numStars; k += 2) {
        starsArray[k] = Math.random()*SCREEN_W;
        starsArray[k+1] = Math.random()*SCREEN_H;
    }
}

// called when ship is no longer invincible after losing a life
function stopBlink() {
    invincible = false;
    clearTimeout(blinking);
}

function updatePositions() {
    // ship
    x += xSpeed;
    if (x > SCREEN_W)
        x = 0;
    else if (x < 0)
        x = SCREEN_W;
    
    y += ySpeed;
    if (y > SCREEN_H)
        y = 0;
    if (y < 0)
        y = SCREEN_H;
        
    switch (spin) {
        case "left":
            angle -= 10 * toRadians;
            break;
        case "right":
            angle += 10 * toRadians;
            break;
    }
    
    if (drawFlame) {
        xSpeed += Math.sin(angle);
        ySpeed -= Math.cos(angle);
    }
    
    // bullet(s)
    for (i in bulletsArray) {
        b = bulletsArray[i];
        if (b.alive) {
            b.age();
            b.x += b.xSpeed;
            b.y += b.ySpeed;
            if (b.x < 0)
                b.x = SCREEN_W;
            else if (b.x > SCREEN_W)
                b.x = 0;
            if (b.y < 0)
                b.y = SCREEN_H;
            else if (b.y > SCREEN_H)
                b.y = 0;
        }
    }
    
    // asteroids
    for (i in asteroidsArray) {
        a = asteroidsArray[i];
        if (a) {
            a.x += a.xSpeed;
            if (a.x > SCREEN_W)
                a.x = 0;
            else if (a.x < 0)
                a.x = SCREEN_W;
            
            a.y += a.ySpeed;
            if (a.y > SCREEN_H)
                a.y = 0;
            else if (a.y < 0)
                a.y = SCREEN_H;
                
            a.angle += a.rotationSpeed;
            if (a.angle > 360 * toRadians)
                a.angle -= 360 * toRadians;
            else if (a.angle < 0)
                a.angle += 360 * toRadians;
            
        }
    }
}


document.onkeydown=function(e) {
    keycode = getKeyCode(e);
    // first should check for keys that do not require being alive
    switch (keycode) {
        case 48:
            // need to figure out how to actually pause the game
            if (status == -1) //confirm("Start new game?"))
                setupGame();
            break;
    }
    if (!alive)
        return;
    switch (keycode) {
        case 37:    // left
            spin = "left";
            break;
        case 39:    // right
            spin = "right";
            break;
        case 38:    // up
            drawFlame = true;
            break;
        case 32:    // space
        case 13:    // enter
            fireBullet();
            break;
    }
}

document.onkeyup=function(e) {
    switch (getKeyCode(e)) {
        case 37:    // left
            spin = "none";
            break;
        case 39:    // right
            spin = "none";
            break;
        case 38:    // up
            drawFlame = false;
            break;
        case 13:    // enter
            break;
    }
}

//document.body.addEventListener
