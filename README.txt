FLASHMASTER - INSTALLATIE EN GEBRUIK

Deze versie is een PWA (installeerbare webapp), geen App Store-app.

INSTALLEREN OP IPHONE
1. Pak de ZIP uit en plaats de inhoud van de map FlashMaster_PWA op een HTTPS-website (bijvoorbeeld een gratis statische hostingdienst).
2. Open de HTTPS-link op de iPhone in Safari.
3. Tik op Delen > Zet op beginscherm > Voeg toe.
4. Open FlashMaster vanaf het beginscherm. Bezoek de site eerst eenmaal met internet voor offline caching.

LOKAAL TESTEN OP PC
Open een terminal in deze map en voer uit: python -m http.server 8000
Open vervolgens http://localhost:8000 in de browser.

FUNCTIES
Kaarten en verzamelingen, klassieke flitskaarten, meerkeuze, typen, goed/fout, examenmix, statistieken, herhalingsintervallen, fouten oefenen, CSV-import/export, JSON-back-up, donker thema en offline cache.

BELANGRIJKE BEPERKINGEN
Dit is een zelfstandig bruikbare eerste versie, geen volledig uitgewerkte productieapp. Herhalingsintervallen zijn een eenvoudige adaptieve variant, niet SM-2. Fouten worden aan het einde van een sessie opnieuw aangeboden via een knop, niet automatisch tussendoor. Pushmeldingen, afbeeldingen, spraak en toleranties voor typefouten zijn nog niet ingebouwd. Gegevens worden lokaal in browseropslag bewaard; maak regelmatig een JSON-back-up. Verwijderen van browsergegevens kan voortgang wissen. Publicatie op HTTPS is nog nodig voordat installatie op de iPhone mogelijk is.
