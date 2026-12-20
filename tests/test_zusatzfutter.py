"""Reproduzierbare lokale Browserprüfung. Start: python -m http.server 8765
aus dem Repository-Wurzelverzeichnis; BASE_URL=http://127.0.0.1:8765/ setzen.
Python Playwright + Chromium erforderlich. Nur synthetische Testdaten.
"""
import json, os, re, tempfile
from pathlib import Path
from datetime import datetime, timezone
from playwright.sync_api import sync_playwright
URL=os.environ.get("BASE_URL","http://127.0.0.1:8765/")
KEY="lina-futterplan-gefressen"
count=0
def check(cond, name):
    global count
    assert cond, name
    count+=1
    print(f"PASS {count:02d} {name}",flush=True)
def day(page):
    return page.evaluate("new Date().toLocaleDateString('sv-SE')")
def entries(page):
    return page.evaluate("(k)=>JSON.parse(localStorage.getItem(k)||'[]')",KEY)
def current(page):
    return next(e for e in entries(page) if e["d"]==day(page))
def kcal(page,id):
    return int(re.search(r'([\d.]+) kcal',page.locator(id).inner_text()).group(1).replace('.',''))
def newctx(browser):
    return browser.new_context(viewport={"width":375,"height":812},is_mobile=True,has_touch=True,locale="de-DE",timezone_id="Europe/Berlin",accept_downloads=True)
def openpage(ctx):
    p=ctx.new_page()
    p.goto(URL)
    return p
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH","/usr/bin/chromium"),args=["--no-sandbox"])
    ctx=newctx(browser); p=openpage(ctx); errors=[];p.on("pageerror",lambda e: errors.append(str(e)))
    p.locator("#weightInput").fill("8,2");p.locator("#weightInput").press("Tab")
    check(p.locator("#heroGoal").inner_text()=="ca. 385 kcal als Tagesziel","Tagesziel unverändert")
    check(p.locator("#eaExtra").input_value()=="" and p.locator("#eaKcal").inner_text()=="Noch nichts gefressen.","Start ohne Extra")
    base_rest=kcal(p,"#restKcal")
    p.locator("#eaExtra").fill("75")
    check(kcal(p,"#eaKcal")==75,"75 Zusatz-kcal gezählt")
    check(385-75-4 <= kcal(p,"#restKcal") <= 385-75,"Rest reduziert, Rundung wie bisher")
    check(current(p)["extraKcal"]==75,"Tagesdatensatz gespeichert")
    p.locator("#eaExtra").fill("95")
    check(kcal(p,"#eaKcal")==95 and len(entries(p))==1,"Korrektur ersetzt statt addiert")
    p.locator('[data-ew="romeo"][data-q="0.5"]').click()
    p.locator('[data-ed="fresh"]').fill("20")
    p.locator('[data-ed="fine"]').fill("10")
    p.locator("#eaSnack").fill("5")
    check(kcal(p,"#eaKcal")==round(95+75*.81+20*3.72+10*3.94+5*.83),"Zusatz plus Nass-, Trockenfutter und Quetschi")
    check(current(p)["extraKcal"]==95,"Andere Eingaben erhalten Zusatzwert")
    exact=95+75*.81+20*3.72+10*3.94+5*.83
    check(385-exact-4 <= kcal(p,"#restKcal") <= 385-exact+.5,"Rest mit allen Futtersorten")
    p.reload();check(p.locator("#eaExtra").input_value()=="95" and current(p)["fresh"]==20,"Neuladen erhält Daten")
    for value in ["-1","1,5","1.5","abc","1e3","10000"]:
        p.locator("#eaExtra").fill(value)
        check(p.locator("#eaExtraErr").is_visible() and current(p)["extraKcal"]==95,"Ungültig abgewiesen: "+value)
    p.locator("#eaExtra").press("Tab")
    check(p.locator("#eaExtra").input_value()=="95","Ungültige Eingabe bei Verlassen zurückgesetzt")
    p.locator("#eaExtra0").click()
    check(p.locator("#eaExtra").input_value()=="" and current(p)["extraKcal"]==0 and current(p)["fresh"]==20,"Null-Taste löscht nur Zusatz")
    p.locator("#eaExtra").fill("450")
    check(p.locator("#restDone").is_visible() and p.locator("#restLines").is_hidden(),"Tagesziel überschritten: kein weiteres Futter")
    p.locator("#eaExtra").fill("")
    check(current(p)["extraKcal"]==0 and p.locator("#restLines").is_visible(),"Leeres Feld setzt auf null")
    p.locator("#eaExtra").fill("73");p.locator("#eaExtra").press("Tab")
    p.evaluate("navigator.canShare=()=>false")
    with p.expect_download() as dl:
        p.locator("#bkSave").click()
    backup=json.loads(Path(dl.value.path()).read_text())
    check(backup["gefressen"][0]["extraKcal"]==73 and backup["gefressen"][0]["fine"]==10,"JSON-Sicherung enthält Zusatz und alte Daten")
    p.locator("#eaExtra0").click()
    p.on("dialog",lambda d:d.accept())
    p.locator("#bkFile").set_input_files({"name":"test.json","mimeType":"application/json","buffer":json.dumps(backup).encode()})
    p.wait_for_function("document.getElementById('eaExtra').value==='73'")
    check(current(p)["extraKcal"]==73 and current(p)["fresh"]==20,"Wiederherstellung neue Sicherung")
    # Altes Format als Sicherung wiederherstellen.
    backup["gefressen"]=[{"d":day(p),"wf":"mjamjam","wet":100,"df":"fine","dry":12,"snack":3}]
    p.locator("#bkFile").set_input_files({"name":"alt.json","mimeType":"application/json","buffer":json.dumps(backup).encode()})
    p.wait_for_function("document.getElementById('eaExtra').value===''")
    check(kcal(p,"#eaKcal")==round(101+12*3.94+3*.83),"Altsicherung ohne Zusatz kompatibel")
    p.locator("#eaExtra").fill("50")
    check(current(p)["mjamjam"]==100 and current(p)["fine"]==12 and current(p)["extraKcal"]==50,"Altdaten beim Speichern erhalten")
    check(p.evaluate("document.documentElement.scrollWidth <= innerWidth"),"Kein horizontaler Überlauf bei 375 px")
    p.evaluate("navigator.serviceWorker.ready")
    p.wait_for_function("!!navigator.serviceWorker.controller")
    ctx.set_offline(True);p.reload()
    check(p.locator("#eaExtra").input_value()=="50","Offline-Neuladen und Daten vorhanden")
    p.locator("#eaExtra").fill("60")
    check(current(p)["extraKcal"]==60,"Offline-Erfassung gespeichert")
    ctx.set_offline(False)
    check(not errors,"Keine JavaScript-Laufzeitfehler")
    ctx.close()
    ctx=newctx(browser);p=ctx.new_page()
    p.clock.install(time=datetime(2026,12,20,22,59,30,tzinfo=timezone.utc)) # UTC 23:59:30 Berlin
    p.goto(URL)
    p.locator("#eaExtra").fill("80")
    check(current(p)["extraKcal"]==80,"Vor Mitternacht gespeichert")
    p.clock.fast_forward(61000)
    check(p.locator("#eaExtra").input_value()=="" and p.locator("#eaKcal").inner_text()=="Noch nichts gefressen.","Tageswechsel setzt auch fokussiertes Feld zurück")
    p.locator("#eaExtra").fill("20")
    check(len(entries(p))==2 and sorted(x["extraKcal"] for x in entries(p))==[20,80],"Neuer Tag getrennt, Vortag erhalten")
    ctx.close();browser.close()
print(f"SUMME: {count} bestanden")
