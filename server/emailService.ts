import nodemailer from 'nodemailer';
import { generateLoadBankReportPDF } from './pdfService';

// Email configuration - using SMTP setup
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'noreply@generatorsource.com',
    pass: process.env.SMTP_PASS || 'placeholder'
  }
});

export interface SendReportEmailParams {
  unitNumber: string;
  manufacturer?: string;
  model?: string;
  kwRating?: string;
  technicianName: string;
  testDate: string;
  testResult: 'passed' | 'failed';
  techNotes?: string;
  observations?: string;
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
  // Environmental
  ambientTemperature?: string;
  humidity?: string;
  weather?: string;
}

export async function sendReportEmail(params: SendReportEmailParams): Promise<boolean> {
  const {
    unitNumber,
    technicianName,
    testDate,
    testResult,
    techNotes,
    observations,
  } = params;

  // Generate PDF with all report data
  const pdfBuffer = generateLoadBankReportPDF(params);
  
  // Format subject line as specified
  const subject = `PCC Load Bank Report Site ${unitNumber}`;
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .header { background-color: #003D6B; color: white; padding: 20px; text-center; }
        .content { padding: 20px; }
        .info-row { margin: 10px 0; }
        .label { font-weight: bold; color: #003D6B; }
        .result { padding: 10px; border-radius: 5px; display: inline-block; margin: 10px 0; }
        .passed { background-color: #d4edda; color: #155724; }
        .failed { background-color: #f8d7da; color: #721c24; }
        .footer { background-color: #f5f5f5; padding: 15px; text-center; margin-top: 20px; font-size: 12px; color: #666; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>PCC Load Bank Test Report</h1>
        <p>Pensacola Christian College • 250 Brent Lane, Pensacola, FL</p>
      </div>
      
      <div class="content">
        <h2>Test Summary</h2>
        
        <div class="info-row">
          <span class="label">Unit Number:</span> ${unitNumber}
        </div>
        
        <div class="info-row">
          <span class="label">Test Date:</span> ${testDate}
        </div>
        
        <div class="info-row">
          <span class="label">Technician:</span> ${technicianName}
        </div>
        
        <div class="info-row">
          <span class="label">Test Result:</span>
          <span class="result ${testResult}">${testResult.toUpperCase()}</span>
        </div>
        
        ${techNotes ? `
          <div class="info-row">
            <span class="label">Technician Notes:</span>
            <p>${techNotes.replace(/\n/g, '<br>')}</p>
          </div>
        ` : ''}
        
        ${observations ? `
          <div class="info-row">
            <span class="label">Observations:</span>
            <p>${observations.replace(/\n/g, '<br>')}</p>
          </div>
        ` : ''}
        
        <div class="info-row" style="margin-top: 20px;">
          <p><strong>Please see the attached PDF for complete test details and load test results.</strong></p>
        </div>
      </div>
      
      <div class="footer">
        <p><strong>Generator Source</strong> • Sales • Rentals • Service</p>
        <p>Professional Load Bank Testing Services</p>
        <p style="font-size: 10px; margin-top: 10px;">Created with DaVinci.AI</p>
      </div>
    </body>
    </html>
  `;

  try {
    // In development/demo mode, just log the email
    if (!process.env.SMTP_USER || process.env.SMTP_USER === 'noreply@generatorsource.com') {
      console.log('[Email Service] Demo mode - Would send email to oliver@generatorsource.com');
      console.log('[Email Service] Subject:', subject);
      console.log('[Email Service] PDF size:', pdfBuffer.length, 'bytes');
      return true;
    }

    await transporter.sendMail({
      from: '"PCC Load Bank Scheduler" <' + process.env.SMTP_USER + '>',
      to: 'oliver@generatorsource.com',
      subject,
      html: htmlContent,
      attachments: [
        {
          filename: `PCC_LoadBank_Report_Unit_${unitNumber}_${testDate.replace(/\//g, '-')}.pdf`,
          content: Buffer.from(pdfBuffer),
          contentType: 'application/pdf',
        },
      ],
    });

    console.log('[Email Service] Successfully sent email to oliver@generatorsource.com');
    return true;
  } catch (error) {
    console.error('[Email Service] Failed to send email:', error);
    return false;
  }
}
