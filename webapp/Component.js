/**
 * eslint-disable @sap/ui5-jsdocs/no-jsdoc
 */

sap.ui.define([
        "sap/ui/core/UIComponent",
        "sap/ui/Device",
        "zlkbestellapp/model/models"
    ],
    function (UIComponent, Device, models) {
        "use strict";

        return UIComponent.extend("zlkbestellapp.Component", {
            metadata: {
                manifest: "json"
            },

            /**
             * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
             * @public
             * @override
             */
            init: function () {
                // call the base component's init function
                UIComponent.prototype.init.apply(this, arguments);

                // enable routing
                this.getRouter().initialize();

                // set the device model
                this.setModel(models.createDeviceModel(), "device");

                // Aktuellen User speichern
                this.currentUser="KIUSER"; // <-- Hier Kürzel eines Testusers eintragen
                let sUserId;
                if(sap.ushell && sap.ushell.Container){
                    sUserId = sap.ushell.Container.getUser().getId();
                        if(sUserId !== "DEFAULT_USER") {
                            this.currentUser = sUserId;
                        }
                }
            }
        });
    }
);