sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/m/MessageToast"
], function (Controller, MessageToast) {
    "use strict";

    return Controller.extend("zlkbestellapp.controller.BaseController", {
        formatPrice: function (sPrice) {
            let rPrice = this.formatFloat(sPrice);
                rPrice = String(parseFloat(rPrice).toFixed(2)).replace(".",",") + " €";

            return rPrice;
        },

        formatProzent: function (sProzent) {
            let rProzent = this.formatFloat(sProzent);
                rProzent = String(parseFloat(rProzent).toFixed(2)).replace(".",",") + " %";
            return rProzent;
        },

        formatFloat: function (sValue) {            
                sValue = String(sValue).replace(",", ".");
                sValue = String(sValue).replace("€", "");
                sValue = String(sValue).replace("%", "");
                sValue = String(sValue).replace(" ", "");
                sValue = parseFloat(sValue);

                if(!sValue || isNaN(sValue)){
                    return 0;
                } else {
                    return sValue;
                } 
        },

        formDatumUhrzeit: function (datum, uhrzeit) {
            // "2026-02-18T19:20:00.000Z"
            var gbest_datumuhrzeit = datum + "T" + uhrzeit + ":00Z"; // Datum und Uhrzeit zusammenführen
            var date = new Date(gbest_datumuhrzeit);    // String -> Objekt
            var userTimezoneOffset = date.getTimezoneOffset() * 60000;  // Zeitverschiebung ermitteln
            var localDate = new Date(date.getTime() + userTimezoneOffset);  // Zeitverschiebung korrigieren
            return localDate;
        },

        onCopyLieferdienst: function (oEvent) {
            let oButton = oEvent.getSource(),
                gbest_id = oButton.getParent().getBindingContext().getObject().id;

            this.odata.read("/ZLKV_BA_GBEST(guid'" + gbest_id + "')/to_ld", {
                success: (oData) => {
                    var ld_link = oData.speisekarte;
                    navigator.clipboard.writeText(ld_link);
                    MessageToast.show("Link kopiert: " + ld_link);
                },
                error: () => {
                    MessageToast.show("Fehler beim Kopieren des Lieferdienst-Links!");
                }
            })
        },

        enableForAdmin: function(admin) {
            // Elemente sollen nur für den den Admin enabled sein
            let currentUser = this.viewModel.getProperty("/currentUser");
            return admin == currentUser;
        },

        enableForBesteller: function(admin, besteller) {
            // Elemente sollen nur für den den Besteller und den Admin enabled sein
            let currentUser = this.viewModel.getProperty("/currentUser");
            return currentUser == besteller || currentUser == admin;
        },

    // ViewModel Hilfsfunktionen
        viewModelSetGbest: function (gbest_id) {
            this.odata.read("/ZLKV_BA_GBEST(guid'" + gbest_id + "')", {
                success: (oData) => {
                    this.gbestSet("id",oData.id);
                    this.gbestSet("admin", oData.admin);
                    this.gbestSetDatumUhrzeit(oData.datumuhrzeit);
                    this.gbestSet("admin_vorname", oData.admin_vorname);
                    this.gbestSet("admin_nachname", oData.admin_nachname);
                    this.gbestSet("id_lieferdienst", oData.id_lieferdienst);
                    this.gbestSet("ld_name", oData.ld_name);
                    this.gbestSet("produktkosten", parseFloat(oData.produktkosten));                    
                    this.gbestSet("rabattsumme", parseFloat(oData.gemeinsamer_rabatt));
                    this.gbestSet("mehrkosten", parseFloat(oData.mehrkosten));
                    this.gbestSet("anzahl_besteller", oData.anzahl_besteller);
                    this.gbestSet("anmerkungen", oData.anmerkungen);
                    this.gbestSet("gesamtpreis", oData.gesamtpreis);
                },
                error: () => {console.log("Fehler beim Laden der Gbest")}
            })
        },

        gbestSetDatumUhrzeit: function(datumuhrzeit) {      
            // "2026-02-18T19:20:00.000Z"
            let datum = datumuhrzeit.toLocaleDateString(); // "18.2.2026"
            let uhrzeit = datumuhrzeit.toLocaleTimeString(); // "20:20:00"

            this.gbestSet("datumuhrzeit", datumuhrzeit);            
            this.gbestSet("datum", datum);            
            this.gbestSet("uhrzeit", uhrzeit);
        },

        createTimestamp: function (datum, uhrzeit) {
            if(!datum || !uhrzeit) return "";
            try {
                const [year, month, day] = datum.split("-").map(Number);
                const [hours, minutes] = uhrzeit.split(":").map(Number);

                const timestamp = new Date(Date.UTC(year, month - 1, day, hours, minutes, "00")); // object Fri Feb 20 2026 ...

                return timestamp.toISOString(); // string '2026-02-20T17:43:00.000Z'
                // return timestamp;
            } catch(e) {
                return "";
            }
        },

        buttonDelLD: function (oEvent) {
            let button = oEvent.getSource(),
                row = button.getParent(),
                idLD = row.getBindingContext().getObject().id;
            this.odata.remove("/ZLK_BA_LDSet(guid'" + idLD + "')", {
                success: () => {
                    this.odata.refresh();
                    MessageToast.show("Lieferdienst wurde gelöscht");
                },
                error: () => {
                    MessageToast.show("Fehler beim Löschen des Lieferdienstes!");
                }
            })
        },

        gbestSet: function(property, value) {
            this.viewModel.setProperty("/" + property, value);
        },

        gbestGet: function(property) {
            return this.viewModel.getProperty("/" + property);
        },

        calcMehrkosten: function () {
            let lieferkosten = this.formatFloat(this.viewModel.getProperty("/lieferkosten")),
                service = this.formatFloat(this.viewModel.getProperty("/service")),
                trinkgeld = this.formatFloat(this.viewModel.getProperty("/trinkgeld")),
                otherMk = this.formatFloat(this.viewModel.getProperty("/otherMk"));
            
            let mehrkosten = this.formatPrice(lieferkosten + service + trinkgeld + otherMk);
            this.viewModel.setProperty("/mehrkosten", mehrkosten);
        }
    });
});