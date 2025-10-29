import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, Shield, Scale, Users, AlertCircle, FileText, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function KnowYourRights() {
  const [expandedSection, setExpandedSection] = useState(null);

  const rightsCategories = [
    {
      title: "Fundamental Rights",
      icon: Shield,
      color: "from-blue-500 to-blue-600",
      sections: [
        {
          name: "Right to Equality",
          content: "Articles 14-18 of Indian Constitution guarantee equality before law, prohibition of discrimination, equality of opportunity, abolition of untouchability, and abolition of titles."
        },
        {
          name: "Right to Freedom",
          content: "Articles 19-22 provide freedom of speech, assembly, association, movement, residence, and profession. Protection of life and personal liberty under Article 21."
        },
        {
          name: "Right Against Exploitation",
          content: "Articles 23-24 prohibit human trafficking, forced labor, and child labor in hazardous employment."
        }
      ]
    },
    {
      title: "Women's Rights",
      icon: Users,
      color: "from-pink-500 to-pink-600",
      sections: [
        {
          name: "Protection from Domestic Violence",
          content: "Protection of Women from Domestic Violence Act, 2005 protects women from all forms of domestic abuse. Call 181 Women Helpline."
        },
        {
          name: "Sexual Harassment at Workplace",
          content: "Sexual Harassment of Women at Workplace Act, 2013 mandates Internal Complaints Committee in organizations. Zero tolerance policy."
        },
        {
          name: "Dowry Prohibition",
          content: "Dowry Prohibition Act, 1961 and Section 498A IPC protect women from dowry demands and cruelty."
        }
      ]
    },
    {
      title: "Criminal Justice Rights",
      icon: Scale,
      color: "from-purple-500 to-purple-600",
      sections: [
        {
          name: "Right to Legal Aid",
          content: "Article 39A ensures free legal aid to poor and disadvantaged. Legal Services Authorities Act, 1987 provides this right."
        },
        {
          name: "Right to Fair Trial",
          content: "Every accused has right to be heard, legal representation, presumption of innocence until proven guilty, and fair trial."
        },
        {
          name: "FIR Rights",
          content: "Police must register FIR for cognizable offenses. You have right to free copy of FIR. Zero FIR can be filed at any police station."
        }
      ]
    },
    {
      title: "Consumer Rights",
      icon: FileText,
      color: "from-green-500 to-green-600",
      sections: [
        {
          name: "Right to Safety",
          content: "Protection against goods/services hazardous to life and property under Consumer Protection Act, 2019."
        },
        {
          name: "Right to Information",
          content: "Right to know quality, quantity, potency, purity, standard and price of goods/services."
        },
        {
          name: "Right to Compensation",
          content: "Right to seek redressal against unfair trade practices and claim compensation for deficiency in services."
        }
      ]
    },
    {
      title: "Cyber Rights",
      icon: AlertCircle,
      color: "from-orange-500 to-orange-600",
      sections: [
        {
          name: "Online Privacy",
          content: "Information Technology Act, 2000 protects personal data. Right to privacy is fundamental right under Article 21."
        },
        {
          name: "Cybercrime Reporting",
          content: "Report cybercrimes at cybercrime.gov.in. National Cyber Crime Helpline: 1930. Register complaints for online fraud, harassment, etc."
        },
        {
          name: "Digital Safety",
          content: "Protection from cyberbullying, identity theft, online harassment, and digital fraud under IT Act and IPC."
        }
      ]
    }
  ];

  const emergencyNumbers = [
    { name: "National Emergency", number: "112" },
    { name: "Women Helpline", number: "181" },
    { name: "Child Helpline", number: "1098" },
    { name: "Cyber Crime Helpline", number: "1930" },
    { name: "Senior Citizen Helpline", number: "14567" },
    { name: "National Legal Services", number: "15100" }
  ];

  return (
    <div className="min-h-screen p-4 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="bg-gradient-to-r from-orange-500 to-green-500 p-4 rounded-full">
              <BookOpen className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-4">Know Your Rights</h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Understanding your legal rights is the first step towards justice. Every citizen of India has constitutional and legal rights.
          </p>
        </div>

        {/* Rights Categories */}
        <div className="space-y-6 mb-12">
          {rightsCategories.map((category, catIndex) => (
            <Card
              key={catIndex}
              className="bg-slate-900/60 backdrop-blur-xl border-white/10 overflow-hidden"
            >
              <CardHeader
                className="cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() => setExpandedSection(expandedSection === catIndex ? null : catIndex)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`bg-gradient-to-br ${category.color} p-4 rounded-xl`}>
                      <category.icon className="w-6 h-6 text-white" />
                    </div>
                    <CardTitle className="text-white text-2xl">{category.title}</CardTitle>
                  </div>
                  {expandedSection === catIndex ? (
                    <ChevronUp className="w-6 h-6 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-6 h-6 text-gray-400" />
                  )}
                </div>
              </CardHeader>
              {expandedSection === catIndex && (
                <CardContent className="space-y-4 pt-0">
                  {category.sections.map((section, secIndex) => (
                    <div
                      key={secIndex}
                      className="bg-slate-800/60 rounded-lg p-6 border border-white/5"
                    >
                      <h3 className="text-lg font-semibold text-white mb-3">{section.name}</h3>
                      <p className="text-gray-300 leading-relaxed">{section.content}</p>
                    </div>
                  ))}
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        {/* Emergency Numbers */}
        <Card className="bg-gradient-to-br from-red-900/40 to-orange-900/40 backdrop-blur-xl border-red-500/30">
          <CardHeader>
            <CardTitle className="text-white text-2xl flex items-center gap-3">
              <AlertCircle className="w-7 h-7 text-red-400" />
              Emergency Helpline Numbers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {emergencyNumbers.map((item, index) => (
                <div
                  key={index}
                  className="bg-slate-900/60 rounded-lg p-4 border border-white/10"
                >
                  <p className="text-gray-400 text-sm mb-1">{item.name}</p>
                  <p className="text-2xl font-bold text-white">{item.number}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Important Notice */}
        <div className="mt-8 text-center">
          <Card className="bg-blue-900/40 backdrop-blur-xl border-blue-400/30 inline-block">
            <CardContent className="p-6">
              <p className="text-blue-200">
                💡 <span className="font-semibold">Remember:</span> These are your constitutional rights. No one can deny them. If your rights are violated, seek legal help immediately.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}