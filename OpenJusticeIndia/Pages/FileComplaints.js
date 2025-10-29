
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, FileText, Globe, Shield, Users, Smartphone, Building, Home } from "lucide-react";

export default function FileComplaints() {
  const complaintPortals = [
    {
      category: "Cybercrime & Online Safety",
      icon: Shield,
      color: "from-blue-500 to-blue-600",
      portals: [
        {
          name: "National Cybercrime Reporting Portal",
          url: "https://cybercrime.gov.in/",
          description: "Report cybercrimes including online financial fraud, hacking, ransomware attacks, and social media crimes."
        },
        {
          name: "Cyber Crime Helpline",
          url: "tel:1930",
          description: "24/7 helpline for immediate cybercrime assistance. Call 1930 for help.",
          isPhone: true
        }
      ]
    },
    {
      category: "Women Safety & Protection",
      icon: Users,
      color: "from-pink-500 to-pink-600",
      portals: [
        {
          name: "Women Helpline",
          url: "tel:181",
          description: "24/7 helpline for women in distress. Immediate assistance for domestic violence, harassment.",
          isPhone: true
        },
        {
          name: "NCW Complaint Portal",
          url: "https://ncwapps.nic.in/onlinecomplaintsv2/",
          description: "National Commission for Women - file complaints online for women's rights violations."
        },
        {
          name: "She-Box (Workplace Harassment)",
          url: "https://shebox.nic.in/",
          description: "Report workplace sexual harassment complaints in government/private organizations."
        }
      ]
    },
    {
      category: "General Complaints",
      icon: FileText,
      color: "from-green-500 to-green-600",
      portals: [
        {
          name: "Public Grievance Portal",
          url: "https://pgportal.gov.in/",
          description: "CPGRAMS - Centralized portal for filing public grievances against government departments."
        },
        {
          name: "National Consumer Helpline",
          url: "https://consumerhelpline.gov.in/",
          description: "File consumer complaints, product/service issues. Call 1800-11-4000 or 14404."
        },
        {
          name: "RTI Online",
          url: "https://rtionline.gov.in/",
          description: "File Right to Information applications online to any government department."
        }
      ]
    },
    {
      category: "Child Protection",
      icon: Home,
      color: "from-purple-500 to-purple-600",
      portals: [
        {
          name: "CHILDLINE India",
          url: "tel:1098",
          description: "24/7 emergency helpline for children in need of care and protection.",
          isPhone: true
        },
        {
          name: "NCPCR (National Commission for Protection of Child Rights)",
          url: "https://ncpcr.gov.in/",
          description: "File complaints regarding child rights violations, abuse, or exploitation."
        }
      ]
    },
    {
      category: "Police Complaints",
      icon: Building,
      color: "from-orange-500 to-orange-600",
      portals: [
        {
          name: "National Emergency Number",
          url: "tel:112",
          description: "Single emergency number for police, fire, medical emergencies across India.",
          isPhone: true
        },
        {
          name: "e-FIR Portal",
          url: "https://www.ecourts.gov.in/",
          description: "File First Information Report online (varies by state). Visit eCourts Services or contact your state police website for specific e-FIR portal."
        }
      ]
    },
    {
      category: "Other Important Portals",
      icon: Globe,
      color: "from-indigo-500 to-indigo-600",
      portals: [
        {
          name: "Ministry of Labour Portal",
          url: "https://labour.gov.in/",
          description: "File complaints related to labor law violations, workplace safety, wages."
        },
        {
          name: "Postal Complaints",
          url: "https://www.indiapost.gov.in/",
          description: "Register complaints about postal services and India Post operations."
        },
        {
          name: "Railway Complaints (RailMadad)",
          url: "https://railmadad.indianrailways.gov.in/",
          description: "File complaints for railway services, safety, cleanliness. Call 139 for help."
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen p-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-r from-orange-500 to-green-500 p-4 rounded-full">
              <FileText className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">File Online Complaints</h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Direct links to official government complaint portals. Your voice matters - report violations and seek justice.
          </p>
        </div>

        {/* Complaint Categories */}
        <div className="space-y-8">
          {complaintPortals.map((category, catIndex) => (
            <Card
              key={catIndex}
              className="bg-slate-900/60 backdrop-blur-xl border-white/10 overflow-hidden"
            >
              <CardHeader>
                <div className="flex items-center gap-4">
                  <div className={`bg-gradient-to-br ${category.color} p-4 rounded-xl`}>
                    <category.icon className="w-6 h-6 text-white" />
                  </div>
                  <CardTitle className="text-white text-2xl">{category.category}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {category.portals.map((portal, portalIndex) => (
                    <div
                      key={portalIndex}
                      className="bg-slate-800/60 rounded-lg p-6 border border-white/5 hover:border-white/20 transition-all"
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-white mb-2 flex items-center gap-2">
                            {portal.isPhone ? <Smartphone className="w-5 h-5 text-green-400" /> : <Globe className="w-5 h-5 text-blue-400" />}
                            {portal.name}
                          </h3>
                          <p className="text-gray-300">{portal.description}</p>
                        </div>
                        <Button
                          onClick={() => {
                            if (portal.isPhone) {
                              window.location.href = portal.url;
                            } else {
                              window.open(portal.url, "_blank", "noopener,noreferrer");
                            }
                          }}
                          className={`bg-gradient-to-r ${category.color} hover:opacity-90 text-white whitespace-nowrap`}
                        >
                          {portal.isPhone ? "Call Now" : "Visit Portal"}
                          <ExternalLink className="w-4 h-4 ml-2" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Important Notes */}
        <div className="mt-12 grid md:grid-cols-2 gap-6">
          <Card className="bg-blue-900/40 backdrop-blur-xl border-blue-400/30">
            <CardHeader>
              <CardTitle className="text-white">📝 Before Filing Complaint</CardTitle>
            </CardHeader>
            <CardContent className="text-gray-300 space-y-2">
              <p>• Keep all evidence ready (documents, screenshots, messages)</p>
              <p>• Note down dates, times, and locations</p>
              <p>• Have identification documents ready</p>
              <p>• Write detailed description of incident</p>
            </CardContent>
          </Card>

          <Card className="bg-green-900/40 backdrop-blur-xl border-green-400/30">
            <CardHeader>
              <CardTitle className="text-white">✅ After Filing Complaint</CardTitle>
            </CardHeader>
            <CardContent className="text-gray-300 space-y-2">
              <p>• Save complaint reference number</p>
              <p>• Take screenshots of submission</p>
              <p>• Follow up regularly on status</p>
              <p>• Keep communication records</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
