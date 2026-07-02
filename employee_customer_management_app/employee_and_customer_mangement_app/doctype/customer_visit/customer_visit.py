# Copyright (c) 2026, akshay and contributors
# For license information, please see license.txt


import frappe
import json
from frappe.model.document import Document

class CustomerVisit(Document):

    def before_save(self):
        if self.latitude and self.longitude:
            self.location = json.dumps({
                "type": "FeatureCollection",
                "features": [
                    {
                        "type": "Feature",
                        "geometry": {
                            "type": "Point",
                            "coordinates": [self.longitude, self.latitude]
                        },
                        "properties": {}
                    }
                ]
            })