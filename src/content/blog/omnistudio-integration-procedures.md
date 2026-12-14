---
title: "Streamlining Data Flows with Omnistudio Integration Procedures"
date: "2026-05-18"
category: "Salesforce Development"
tags: ["Omnistudio", "Integration Procedures", "DataMapper", "JSON"]
summary: "Understand why Integration Procedures are the backend engine of Omnistudio, and how to utilize them to parse, transform, and integrate external REST APIs."
---

Omnistudio (formerly Vlocity) is a powerful addition to the Salesforce ecosystem, enabling developers to build guided consumer interactions quickly. While OmniScripts and FlexCards handle the user interface, **Integration Procedures (IPs)** do the heavy lifting in the background.

Let's explore why Integration Procedures are critical and how they compare to traditional Apex integrations.

---

## What is an Integration Procedure?

An Integration Procedure is a declarative application-building tool that executes multiple server-side data processes in a single transaction. IPs read data from Salesforce, call external REST APIs, run conditional branching, and return JSON outputs to FlexCards or OmniScripts.

Because IPs run server-side and aggregate requests, they are highly performant—especially on mobile networks.

---

## Core Components of an IP

1. **DataMapper Extract Action**: Reads data from Salesforce objects and formats it as JSON.
2. **HTTP Action**: Initiates outbound REST or SOAP API requests.
3. **DataMapper Transform Action**: Translates JSON formats (e.g., converting an external API payload into the format expected by a FlexCard).
4. **Conditional Blocks**: If/Else logic blocks that run tasks conditionally.
5. **Response Action**: Sends the consolidated JSON output back to the calling interface.

---

## IPs vs. Apex Controllers: When to Use What?

| Feature | Integration Procedures | Apex Controller |
| :--- | :--- | :--- |
| **Development Style** | Declarative (Drag-and-Drop) | Programmatic (Writing Code) |
| **Maintenance** | Low (Updates don't require deployment packages) | Medium (Requires deployment cycles & test coverage) |
| **API Consolidation** | Excellent (Native HTTP Actions, easy JSON paths) | Custom (Requires writing HTTP request/response code) |
| **Performance** | Optimized server-side operations | Highly customizable, but requires caching structures |

---

## Structuring a Transform with DataMapper

When calling an external API, the payload might contain deeply nested keys that aren't clean for your FlexCard layout. A DataMapper Transform sits directly after the HTTP Action to clean up the keys:

```json
// Input from External API (HTTP Action Output)
{
  "customer_records": [
    {
      "account_ref_num": "ACC-9921",
      "contact_details": {
        "full_name": "Siva Premchand Reddy",
        "primary_email": "prem@example.com"
      }
    }
  ]
}
```

```json
// Desired Output to FlexCard (DataMapper Transform Output)
{
  "accountId": "ACC-9921",
  "clientName": "Siva Premchand Reddy",
  "clientEmail": "prem@example.com"
}
```

By mapping `customer_records:contact_details:full_name` to `clientName`, you eliminate client-side parsing. The UI loads instantly, and your code remains maintainable.

Integration Procedures are a game-changer for Salesforce developers. They bridge the gap between complex integrations and declarative building, leading to faster delivery cycles and cleaner architecture.
