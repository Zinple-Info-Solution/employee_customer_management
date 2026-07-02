// Copyright (c) 2026, akshay and contributors
// For license information, please see license.txt

// frappe.ui.form.on("Customer Visit", {
// 	refresh(frm) {

// 	},
// });


frappe.ui.form.on('Customer Visit', {

    onload: function(frm) {
        update_location(frm);
    },

    latitude: function(frm) {
        update_location(frm);
    },

    longitude: function(frm) {
        update_location(frm);
    }

});

function update_location(frm) {
    let lat = frm.doc.latitude;
    let lng = frm.doc.longitude;

    if (lat && lng) {
        let geojson = JSON.stringify({
            "type": "FeatureCollection",
            "features": [
                {
                    "type": "Feature",
                    "geometry": {
                        "type": "Point",
                        "coordinates": [lng, lat]
                    },
                    "properties": {}
                }
            ]
        });

        frm.set_value('location', geojson);
        frm.refresh_field('location');
    }
}