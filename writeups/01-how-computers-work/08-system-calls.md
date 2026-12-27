# Watch a program talk to the kernel

Trace a free weather app, catch it reading saved passwords, and block it.

[Open the lab](https://shellschool.net/tracks/foundations/#/m/01-how-computers-work/08-system-calls) | [All write-ups](../README.md)

> Everything here is simulated and fictional. Use these skills only on systems you own or have written permission to test.

## Listen in

### 1. Start recording system calls

Programs may not touch files or the network directly. They must ask the **kernel**, and each request is a **system call**. A tracer writes down every one of them.

- Press **Start recording**.
- Every line is one request from a program to the kernel.

### 2. Open Weather Now while the tracer is recording

Start the recording first, then the program, or you miss the beginning. If you were too late, press Refresh inside the weather app.

- Click **Weather Now** in the taskbar.
- If the recording was off, start it and press **Refresh** in the app.

### 3. Show only the calls made by weather.exe

A quiet computer still makes thousands of calls. The skill is to filter, so choose one program in the list and forget the rest for now.

- Open the list **All programs** and choose **weather.exe**.

## Catch it

### 4. It reads one file that has nothing to do with weather. Which?

Ask one question about every line: does this fit what the program is for? A weather app needs settings, a cache and a forecast server. It does not need anything that belongs to your browser.

- Read only the lines that say ReadFile, and look at the column Target.
- Most of them are in the folder WeatherNow, which is fine. One is in a folder that belongs to the browser.

**Answer:** `Saved Logins.db`

### 5. Which address does it then send data to?

Stolen data has to leave the computer. Look at the network calls that come right after the suspicious file. The forecast server has a name, and this one has only numbers.

- Look at the lines right after the stolen file.
- Choose **Network** in the list "All kinds". Two servers appear: one with a name and one with only numbers.

**Answer:** `203.0.113.50`

## Stop it

### 6. Block weather.exe from reading that file, then refresh the app

Because everything goes through the kernel, one rule there is enough. Block the call, then make the app try again and see what happens.

- Press **Block this**, go to Weather Now and press **Refresh**.
- The line now says ACCESS DENIED, and nothing is sent any more.
