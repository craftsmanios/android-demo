//log = System.log;
LOG_VERBOSE = System._LOG_VERBOSE;
LOG_DEBUG = System._LOG_DEBUG;
LOG_INFO = System._LOG_INFO;
LOG_WARN = System._LOG_WARN;
LOG_ERROR = System._LOG_ERROR;

/*
 * Extract the "interesting" line from a stack dump.  Used by assert()
 * and log()
 */
System.getStackStr = function System_getStackStr(stack) {
    /* grab the second line; this is VM-dependent */
    var stackStr = "";
    if (stack != null) {
        var i, strStart = 0, strEnd;
        for (i = 0; i < 2; i++) {
            strEnd = strStart;
            strStart = stack.indexOf('\n', strStart);
            if (strStart < 0)
                break;
            strStart++;
        }
        if (strEnd < strStart-1)
            stackStr = stack.substring(strEnd, strStart-1);
    }

    return stackStr;
}

/*
 * Debug log function, maps more or less directly to runtime logging.
 */
System.log = function System_log(priority, tag, message) {
    /* grab a copy of the stack (is there a better way to do this?) */
    var stack;
    try { throw new Error("test"); }
    catch (e) { stack = e.stacktrace; }

    stackStr = System.getStackStr(stack);

    if (stackStr.length <= 1)
        stackStr = "@???:0";

    var split1, split2, func;
    split1 = stackStr.split('@', 2);        // function and file:line
    split2 = split1[1].split(':', 2);       // file and line

    func = split1[0];
    if (func.length < 2)
        func = "_global()";
    func = func.slice(0, -2);

    // six args: priority, tag, file, line, function, message
    System.writeLog(priority, tag, split2[0], split2[1], func, message);
}


print("System.writeLog() test");
System.log(LOG_DEBUG, "test", "test kjs bindings for System");


print("");
print("System.getFileNames() test");
var dir = "android/app/common/default/default/tests/html";

print("path = " + dir);

var list = System.getFileNames(dir);

System.print("NumFiles = " + list.length);
for (var i=0; i < list.length; i++) {
    var f = list[i];
    System.print("> " + f);
}


print("");
print("System.readFile() test");
var file = "android/app/common/default/default/tests/html/helloworld.html";
var string = System.loadFile(file);

if (string != null) {
//    print("got a string!");
//    System.print("File content:");
//    System.print("----- begin --------");
//    System.print(string);
//    System.print("----- end --------");
}
else {
    System.print("*** cannot read '"+file+"' ***");
}


print("");
print("System.runScript() test");

function runScript(name)
{
    try {
        System.print("runScript " + name);
        System.runScript(name);     // no meaningful return value
        return true;
    }
    catch (e) {
        // We may not get here.  If System.runScript fails because the
        // file was not found, it seems to regard it as a fatal error
        // and just trashes everything.  This doesn't seem right.
        print("*** FAILED trying to load " + name + ": " + e.message);
        return false;
    }
}

runScript("test2.js");


print("");
print("System constructor test");
var sys = new System();
if (sys != null) {
	sys.print("System constructor succeeded!\n");
}
else {
	print("System constructor failed\n");
}

var sys2 = System();
if (sys2 != null) {
	sys2.print("System constructor2 succeeded!\n");
}
else {
	print("System constructor2 failed\n");
}

print("");
print("System return Undefined test");
var retVal = System.print();
if (retVal == null) {
	print("System.print returned null or undefined value\n");
}

print("");
print("Date prototype test");
Date.prototype.foo = function(s) {
	System.print("date foo: " + s);
}
var myDate = new Date();
myDate.foo(3);

// this doesn't work!
//var now = Date.getSeconds();
//System.print("now = " + now);

App.print("");
App.print("App prototype test");
App.prototype.foo = function(s) {
	App.print("App foo: " + s);
}
var app = new App();
app.foo("bar");
