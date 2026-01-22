import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

interface ReportData {
  // Unit info
  unitNumber: string;
  manufacturer?: string;
  model?: string;
  kwRating?: string;
  
  // Test info
  testDate: string;
  technicianName: string;
  testResult: "passed" | "failed";
  
  // Environmental
  ambientTemperature?: string;
  humidity?: string;
  weather?: string;
  
  // Load test data
  noLoadVoltage?: string;
  noLoadFrequency?: string;
  load25Voltage?: string;
  load25Frequency?: string;
  load25Amps?: string;
  load50Voltage?: string;
  load50Frequency?: string;
  load50Amps?: string;
  load75Voltage?: string;
  load75Frequency?: string;
  load75Amps?: string;
  load100Voltage?: string;
  load100Frequency?: string;
  load100Amps?: string;
  
  // Notes
  observations?: string;
  techNotes?: string;
}

export function generateLoadBankReportPDF(data: ReportData): Uint8Array {
  const doc = new jsPDF();
  
  // Add Generator Source logo (top left)
  // Note: In production, you would load the actual logo image
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("GENERATOR SOURCE", 20, 20);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("SALES - RENTALS - SERVICE", 20, 26);
  
  // Add PCC logo and info (top right)
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("PENSACOLA CHRISTIAN COLLEGE", 200, 20, { align: "right" });
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("250 Brent Lane, Pensacola, FL", 200, 26, { align: "right" });
  doc.text("Contact: Louis Slaughter 850-982-3349", 200, 31, { align: "right" });
  
  // Title
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 51, 102); // Generator Source blue
  doc.text("LOAD BANK TEST REPORT", 105, 45, { align: "center" });
  
  // Test result badge
  const resultColor = data.testResult === "passed" ? [34, 197, 94] : [239, 68, 68];
  doc.setFillColor(resultColor[0], resultColor[1], resultColor[2]);
  doc.roundedRect(85, 50, 40, 10, 2, 2, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.text(data.testResult.toUpperCase(), 105, 57, { align: "center" });
  
  // Reset text color
  doc.setTextColor(0, 0, 0);
  
  // Unit Information
  let yPos = 70;
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Unit Information", 20, yPos);
  yPos += 7;
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Unit Number: ${data.unitNumber}`, 20, yPos);
  yPos += 5;
  if (data.manufacturer) {
    doc.text(`Manufacturer: ${data.manufacturer}`, 20, yPos);
    yPos += 5;
  }
  if (data.model) {
    doc.text(`Model: ${data.model}`, 20, yPos);
    yPos += 5;
  }
  if (data.kwRating) {
    doc.text(`kW Rating: ${data.kwRating}`, 20, yPos);
    yPos += 5;
  }
  
  // Test Information
  yPos += 5;
  doc.setFont("helvetica", "bold");
  doc.text("Test Information", 20, yPos);
  yPos += 7;
  
  doc.setFont("helvetica", "normal");
  doc.text(`Test Date: ${data.testDate}`, 20, yPos);
  yPos += 5;
  doc.text(`Technician: ${data.technicianName}`, 20, yPos);
  yPos += 5;
  
  // Environmental Conditions
  if (data.ambientTemperature || data.humidity || data.weather) {
    yPos += 5;
    doc.setFont("helvetica", "bold");
    doc.text("Environmental Conditions", 20, yPos);
    yPos += 7;
    
    doc.setFont("helvetica", "normal");
    if (data.ambientTemperature) {
      doc.text(`Temperature: ${data.ambientTemperature}°F`, 20, yPos);
      yPos += 5;
    }
    if (data.humidity) {
      doc.text(`Humidity: ${data.humidity}%`, 20, yPos);
      yPos += 5;
    }
    if (data.weather) {
      doc.text(`Weather: ${data.weather}`, 20, yPos);
      yPos += 5;
    }
  }
  
  // Load Test Results Table
  yPos += 5;
  doc.setFont("helvetica", "bold");
  doc.text("Load Test Results", 20, yPos);
  yPos += 5;
  
  const tableData = [
    ["No Load", data.noLoadVoltage || "-", data.noLoadFrequency || "-", "-"],
    ["25% Load", data.load25Voltage || "-", data.load25Frequency || "-", data.load25Amps || "-"],
    ["50% Load", data.load50Voltage || "-", data.load50Frequency || "-", data.load50Amps || "-"],
    ["75% Load", data.load75Voltage || "-", data.load75Frequency || "-", data.load75Amps || "-"],
    ["100% Load", data.load100Voltage || "-", data.load100Frequency || "-", data.load100Amps || "-"],
  ];
  
  autoTable(doc, {
    startY: yPos,
    head: [["Load Level", "Voltage (V)", "Frequency (Hz)", "Amps (A)"]],
    body: tableData,
    theme: "striped",
    headStyles: { fillColor: [0, 51, 102] }, // Generator Source blue
  });
  
  // Observations and Notes
  yPos = (doc as any).lastAutoTable.finalY + 10;
  
  if (data.observations) {
    doc.setFont("helvetica", "bold");
    doc.text("Observations:", 20, yPos);
    yPos += 5;
    doc.setFont("helvetica", "normal");
    const observationsLines = doc.splitTextToSize(data.observations, 170);
    doc.text(observationsLines, 20, yPos);
    yPos += observationsLines.length * 5 + 5;
  }
  
  if (data.techNotes) {
    doc.setFont("helvetica", "bold");
    doc.text("Technical Notes:", 20, yPos);
    yPos += 5;
    doc.setFont("helvetica", "normal");
    const notesLines = doc.splitTextToSize(data.techNotes, 170);
    doc.text(notesLines, 20, yPos);
    yPos += notesLines.length * 5;
  }
  
  // Footer
  const pageHeight = doc.internal.pageSize.height;
  doc.setFontSize(8);
  doc.setTextColor(128, 128, 128);
  doc.text("Generated by Generator Source Load Bank Testing System", 105, pageHeight - 20, { align: "center" });
  doc.text("Created with DaVinci.AI", 200, pageHeight - 10, { align: "right" });
  
  // Return PDF as Uint8Array
  return doc.output("arraybuffer") as unknown as Uint8Array;
}
