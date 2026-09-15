import {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  BorderStyle,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ShadingType,
  Packer,
} from "docx";
import { Analysis, Contract, Clause } from "@/types/contract";

export async function generateNegotiatedDocx(
  contract: Contract,
  analysis: Analysis
): Promise<Blob> {
  const sections: (Paragraph | Table)[] = [];

  // Title Header
  sections.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [
        new TextRun({
          text: "LEXAI NEGOTIATED CONTRACT REPORT",
          size: 20,
          bold: true,
          color: "10B981",
          font: "Calibri",
        }),
      ],
    })
  );

  sections.push(
    new Paragraph({
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { after: 200 },
      children: [
        new TextRun({
          text: contract.name.replace(/\.[^/.]+$/, "").toUpperCase(),
          size: 36,
          bold: true,
          font: "Calibri",
          color: "0F172A",
        }),
      ],
    })
  );

  // Metadata Box
  const dateStr = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  sections.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
      children: [
        new TextRun({
          text: `Negotiated & Redlined via LexAI Enterprise · ${dateStr} · Initial Risk Score: ${analysis.risk_score}/10`,
          italics: true,
          size: 18,
          color: "64748B",
          font: "Calibri",
        }),
      ],
    })
  );

  // Divider
  sections.push(
    new Paragraph({
      border: {
        bottom: { color: "CBD5E1", size: 6, style: BorderStyle.SINGLE },
      },
      spacing: { after: 300 },
    })
  );

  // Section 1: Executive Summary
  sections.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 200, after: 120 },
      children: [
        new TextRun({
          text: "1. Executive Summary & Risk Overview",
          size: 26,
          bold: true,
          color: "0F172A",
          font: "Calibri",
        }),
      ],
    })
  );

  sections.push(
    new Paragraph({
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: analysis.summary || "No summary provided.",
          size: 21,
          font: "Calibri",
          color: "334155",
        }),
      ],
    })
  );

  // Indian Contract Act Compliance Audit
  if (analysis.indian_compliance) {
    const ic = analysis.indian_compliance;
    sections.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 180, after: 120 },
        children: [
          new TextRun({
            text: "Indian Contract Act & Dispute Resolution Compliance",
            size: 22,
            bold: true,
            color: "0F172A",
            font: "Calibri",
          }),
        ],
      })
    );

    sections.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: "• Section 27 (Restraint of Trade / Non-Compete): ",
            bold: true,
            size: 20,
            font: "Calibri",
          }),
          new TextRun({
            text: ic.non_compete_valid
              ? "COMPLIANT — No void post-employment non-compete covenants detected."
              : "ACTION TAKEN — Void non-compete detected and redlined into enforceable non-solicitation.",
            color: ic.non_compete_valid ? "10B981" : "DC2626",
            bold: true,
            size: 20,
            font: "Calibri",
          }),
        ],
      })
    );

    sections.push(
      new Paragraph({
        spacing: { after: 100 },
        children: [
          new TextRun({
            text: "• Dispute Resolution & Arbitration: ",
            bold: true,
            size: 20,
            font: "Calibri",
          }),
          new TextRun({
            text: ic.arbitration_notes || "Compliant with mutual appointment standards.",
            size: 20,
            font: "Calibri",
          }),
        ],
      })
    );

    sections.push(
      new Paragraph({
        spacing: { after: 240 },
        children: [
          new TextRun({
            text: "• Stamp Duty & Admissibility (Indian Stamp Act 1899): ",
            bold: true,
            size: 20,
            font: "Calibri",
          }),
          new TextRun({
            text: ic.stamp_duty_notes || "Must be executed with appropriate e-stamping under State Stamp Act.",
            size: 20,
            font: "Calibri",
          }),
        ],
      })
    );
  }

  // Section 2: Flagged Risks Table
  if (analysis.red_flags && analysis.red_flags.length > 0) {
    sections.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 240, after: 160 },
        children: [
          new TextRun({
            text: "2. Key Legal Risks & Redlining Actions",
            size: 26,
            bold: true,
            color: "0F172A",
            font: "Calibri",
          }),
        ],
      })
    );

    const tableRows = [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 25, type: WidthType.PERCENTAGE },
            shading: { fill: "F1F5F9", type: ShadingType.CLEAR },
            children: [
              new Paragraph({
                children: [new TextRun({ text: "Risk Issue", bold: true, size: 19, font: "Calibri" })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 15, type: WidthType.PERCENTAGE },
            shading: { fill: "F1F5F9", type: ShadingType.CLEAR },
            children: [
              new Paragraph({
                children: [new TextRun({ text: "Severity", bold: true, size: 19, font: "Calibri" })],
              }),
            ],
          }),
          new TableCell({
            width: { size: 60, type: WidthType.PERCENTAGE },
            shading: { fill: "F1F5F9", type: ShadingType.CLEAR },
            children: [
              new Paragraph({
                children: [
                  new TextRun({ text: "Redline Recommendation", bold: true, size: 19, font: "Calibri" }),
                ],
              }),
            ],
          }),
        ],
      }),
    ];

    for (const flag of analysis.red_flags) {
      tableRows.push(
        new TableRow({
          children: [
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: flag.title, bold: true, size: 18, font: "Calibri" })],
                }),
              ],
            }),
            new TableCell({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: flag.severity.toUpperCase(),
                      bold: true,
                      size: 18,
                      font: "Calibri",
                      color: flag.severity === "high" ? "DC2626" : "D97706",
                    }),
                  ],
                }),
              ],
            }),
            new TableCell({
              children: [
                new Paragraph({
                  children: [
                    new TextRun({
                      text: flag.recommendation || flag.description,
                      size: 18,
                      font: "Calibri",
                    }),
                  ],
                }),
              ],
            }),
          ],
        })
      );
    }

    sections.push(
      new Table({
        rows: tableRows,
        width: { size: 100, type: WidthType.PERCENTAGE },
      })
    );
  }

  // Section 3: Full Negotiated Contract Clauses
  sections.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 360, after: 180 },
      children: [
        new TextRun({
          text: "3. Complete Negotiated Agreement",
          size: 26,
          bold: true,
          color: "0F172A",
          font: "Calibri",
        }),
      ],
    })
  );

  const clausesList = analysis.clauses || [];
  clausesList.forEach((clause: Clause, index: number) => {
    const isNegotiated = clause.is_negotiated || (clause.redline && clause.redline.status === "applied");

    sections.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 200, after: 100 },
        children: [
          new TextRun({
            text: `${index + 1}. ${clause.title.toUpperCase()}`,
            bold: true,
            size: 22,
            font: "Calibri",
            color: isNegotiated ? "059669" : "1E293B",
          }),
          ...(isNegotiated
            ? [
                new TextRun({
                  text: "  [AI REDLINED & ACCEPTED]",
                  bold: true,
                  size: 17,
                  color: "059669",
                  font: "Calibri",
                }),
              ]
            : []),
        ],
      })
    );

    // If negotiated, show callout box and negotiated text
    if (isNegotiated && clause.redline) {
      sections.push(
        new Paragraph({
          shading: { fill: "ECFDF5", type: ShadingType.CLEAR },
          spacing: { after: 120 },
          children: [
            new TextRun({
              text: "REVISION RATIONALE: ",
              bold: true,
              size: 18,
              color: "065F46",
              font: "Calibri",
            }),
            new TextRun({
              text: clause.redline.rationale,
              italics: true,
              size: 18,
              color: "047857",
              font: "Calibri",
            }),
          ],
        })
      );
    }

    sections.push(
      new Paragraph({
        spacing: { after: 180 },
        shading: isNegotiated ? { fill: "F0FDF4", type: ShadingType.CLEAR } : undefined,
        children: [
          new TextRun({
            text: clause.content,
            size: 21,
            font: "Calibri",
            color: "1E293B",
          }),
        ],
      })
    );
  });

  // Section 4: Signatures
  sections.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 400, after: 200 },
      children: [
        new TextRun({
          text: "4. Execution & Signatures",
          size: 26,
          bold: true,
          color: "0F172A",
          font: "Calibri",
        }),
      ],
    })
  );

  sections.push(
    new Paragraph({
      spacing: { after: 300 },
      children: [
        new TextRun({
          text: "IN WITNESS WHEREOF, the Parties hereto have caused this Negotiated Agreement to be duly executed by their authorized signatories.",
          italics: true,
          size: 20,
          font: "Calibri",
        }),
      ],
    })
  );

  const sigTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                children: [new TextRun({ text: "PARTY A / COMPANY", bold: true, size: 19, font: "Calibri" })],
              }),
              new Paragraph({ spacing: { before: 300 }, children: [new TextRun({ text: "Signature: _______________________", size: 19, font: "Calibri" })] }),
              new Paragraph({ spacing: { before: 100 }, children: [new TextRun({ text: "Name: ____________________________", size: 19, font: "Calibri" })] }),
              new Paragraph({ spacing: { before: 100 }, children: [new TextRun({ text: "Title: ____________________________", size: 19, font: "Calibri" })] }),
              new Paragraph({ spacing: { before: 100 }, children: [new TextRun({ text: "Date: _____________________________", size: 19, font: "Calibri" })] }),
            ],
          }),
          new TableCell({
            width: { size: 50, type: WidthType.PERCENTAGE },
            children: [
              new Paragraph({
                children: [new TextRun({ text: "PARTY B / COUNTERPARTY", bold: true, size: 19, font: "Calibri" })],
              }),
              new Paragraph({ spacing: { before: 300 }, children: [new TextRun({ text: "Signature: _______________________", size: 19, font: "Calibri" })] }),
              new Paragraph({ spacing: { before: 100 }, children: [new TextRun({ text: "Name: ____________________________", size: 19, font: "Calibri" })] }),
              new Paragraph({ spacing: { before: 100 }, children: [new TextRun({ text: "Title: ____________________________", size: 19, font: "Calibri" })] }),
              new Paragraph({ spacing: { before: 100 }, children: [new TextRun({ text: "Date: _____________________________", size: 19, font: "Calibri" })] }),
            ],
          }),
        ],
      }),
    ],
  });

  sections.push(sigTable);

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: sections,
      },
    ],
  });

  return await Packer.toBlob(doc);
}

/**
 * Triggers browser file download of the generated DOCX
 */
export async function downloadNegotiatedDocx(contract: Contract, analysis: Analysis): Promise<void> {
  const blob = await generateNegotiatedDocx(contract, analysis);
  const cleanName = contract.name.replace(/\.[^/.]+$/, "").replace(/\s+/g, "_");
  const filename = `${cleanName}_Negotiated_LexAI.docx`;

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
