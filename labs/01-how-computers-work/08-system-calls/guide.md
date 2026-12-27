# Listen in
## on > Two modes
Programs may not touch files or the network directly. They must ask the **kernel**, and each request is a **system call**. A tracer writes down every one of them.
? It is the first button in the Call Tracer window.
? Nothing is recorded until you start. Once you do, lines begin to appear.
? Press **Start recording**. Every line is one request from a program to the kernel.
## run > Tracing
Start the recording first, then the program, or you miss the beginning. If you were too late, press Refresh inside the weather app.
? The weather app has a sun and a cloud on its icon.
? You can open it from the taskbar at the bottom, or from the desktop with a double-click.
? Click **Weather Now** in the taskbar. If the recording was off, start it and press **Refresh** in the app.
~ if app(weather) && !trace.on: The app is open, but nothing is being recorded. Press Start recording, then Refresh in the app.
## filter > Tracing
A quiet computer still makes thousands of calls. The skill is to filter, so choose one program in the list and forget the rest for now.
? You want to hide what the other programs do.
? Next to the recording button is a list that says "All programs".
? Open the list **All programs** and choose **weather.exe**.
# Catch it
## file > Infostealers
Ask one question about every line: does this fit what the program is for? A weather app needs settings, a cache and a forecast server. It does not need anything that belongs to your browser.
? Read only the lines that say ReadFile, and look at the column Target.
? Most of them are in the folder WeatherNow, which is fine. One is in a folder that belongs to the browser.
? It is **Saved Logins.db** in the Tidebrowser folder. That is where the browser keeps passwords.
~ ans hosts: Reading hosts is normal. Many programs do that before they connect. Keep looking.
~ ans settings.json: Its own settings are fine. Look for a file that belongs to another program.
~ ans today.json: That is its own cache. Look for a file that belongs to another program.
## ip > Infostealers
Stolen data has to leave the computer. Look at the network calls that come right after the suspicious file. The forecast server has a name, and this one has only numbers.
? Look at the lines right after the stolen file.
? Choose **Network** in the list "All kinds". Two servers appear: one with a name and one with only numbers.
? It is **203.0.113.50**, and the app sends 14 KB to it. A forecast needs no more than the name of your city.
~ ans api.weathernow.test: That is the real forecast server. Look at the last two calls.
# Stop it
## block > What the operating system does
Because everything goes through the kernel, one rule there is enough. Block the call, then make the app try again and see what happens.
? Select the line you want to forbid first. The button is on the right.
? Choose the ReadFile line that ends in Saved Logins.db. The panel on the right shows what it means, and below that is **Block this**.
? Press **Block this**, go to Weather Now and press **Refresh**. The line now says ACCESS DENIED, and nothing is sent any more.
~ if trace.denied-net: You blocked the sending, which helps. The app can still read the passwords, so block the file as well.
~ if trace.rule:/C/Users/mary/AppData/Local/Tidebrowser/User Data/Saved Logins.db: The rule is in place. Now press Refresh in Weather Now to test it.
