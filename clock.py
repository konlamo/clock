from datetime import datetime, time, tzinfo
import time
import tkinter as tk


currentTime =  0
# Clock Settings
font = "?"
size = 1
backGroundColor = 1
numberColor = 1

def getTime():
    currentTime =  (datetime.now().time())
    return currentTime


#def displayTime(time)
    

def timeLoop():
    print(getTime())
    time.sleep(1)
    timeLoop()




#window = tk.Tk()