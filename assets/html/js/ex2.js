document.write("begin test...<br>");

var i=0;
var j=0;
for (i=0; i<10; i++) {
  j+=i;
}

document.write("10! = " + j + "<br><br>");

document.write("Date prototype test<br>");
Date.prototype.foo = function(s) {
	document.write("date foo: " + s + "<br");
}
var myDate = new Date();
myDate.foo(3);


