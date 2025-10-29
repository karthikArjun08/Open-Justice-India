{
  "name": "Case",
  "type": "object",
  "properties": {
    "case_type": {
      "type": "string",
      "enum": [
        "crime",
        "abuse",
        "workplace_harassment",
        "property_dispute",
        "cybercrime",
        "domestic_violence",
        "consumer_rights",
        "other"
      ],
      "description": "Type of legal case"
    },
    "description": {
      "type": "string",
      "description": "Detailed description of the case"
    },
    "status": {
      "type": "string",
      "enum": [
        "submitted",
        "under_review",
        "resolved",
        "closed"
      ],
      "default": "submitted",
      "description": "Current status of the case"
    },
    "priority": {
      "type": "string",
      "enum": [
        "low",
        "medium",
        "high",
        "emergency"
      ],
      "default": "medium"
    },
    "complaint_filed": {
      "type": "boolean",
      "default": false,
      "description": "Whether official complaint has been filed"
    },
    "portal_link": {
      "type": "string",
      "description": "Link to official complaint portal used"
    },
    "notes": {
      "type": "string",
      "description": "Additional notes and updates"
    }
  },
  "required": [],
  "rls": {
    "create": {
      "user_condition": {
        "role": {
          "$ne": "guest"
        }
      }
    },
    "read": {
      "$or": [
        {
          "created_by": "{{user.email}}"
        },
        {
          "user_condition": {
            "role": "admin"
          }
        }
      ]
    },
    "update": {
      "$or": [
        {
          "created_by": "{{user.email}}"
        },
        {
          "user_condition": {
            "role": "admin"
          }
        }
      ]
    },
    "delete": {
      "$or": [
        {
          "created_by": "{{user.email}}"
        },
        {
          "user_condition": {
            "role": "admin"
          }
        }
      ]
    }
  }
}