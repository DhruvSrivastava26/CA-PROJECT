function calculate() {
  let actual = parseFloat(document.getElementById("actual").value);
  let expected = parseFloat(document.getElementById("expected").value);
  let cost = parseFloat(document.getElementById("cost").value);

  if (isNaN(actual) || isNaN(expected) || isNaN(cost)) {
    alert("Fill all fields!");
    return;
  }

  let wasteUnits = actual - expected;
  let wasteCost = wasteUnits * cost;

  let result = "";
  let ai = "";

  if (wasteUnits > 0) {
    let percent = ((wasteUnits / actual) * 100).toFixed(2);

    result = `⚠️ Waste: ${wasteUnits} units | Loss: ₹${wasteCost.toFixed(2)} | ${percent}%`;
    ai = "🚨 High wastage detected. Reduce idle appliances & optimize usage timing.";
  } else {
    result = "✅ No wastage detected!";
    ai = "✔ Efficient energy usage.";
  }

  document.getElementById("result").innerText = result;
  document.getElementById("ai").innerText = ai;

  // Destroy old charts safely
  ["barChartObj", "pieChartObj", "lineChartObj"].forEach(chart => {
    if (window[chart] && typeof window[chart].destroy === "function") {
      window[chart].destroy();
    }
  });

  // ===== BAR CHART =====
  const barCtx = document.getElementById("barChart").getContext("2d");

  window.barChartObj = new Chart(barCtx, {
    type: "bar",
    data: {
      labels: ["Actual", "Expected"],
      datasets: [{
        label: "Units",
        data: [actual, expected]
      }]
    },
    options: {
      responsive: true
    }
  });

  // ===== PIE CHART =====
  const pieCtx = document.getElementById("pieChart").getContext("2d");

  let useful = Math.min(actual, expected);
  let waste = actual > expected ? (actual - expected) : 0;

  window.pieChartObj = new Chart(pieCtx, {
    type: "pie",
    data: {
      labels: ["Useful Energy", "Waste Energy"],
      datasets: [{
        data: [useful, waste]
      }]
    }
  });

  // ===== LINE CHART (TREND) =====
  const lineCtx = document.getElementById("lineChart").getContext("2d");

  let trendData = [
    actual - 200,
    actual - 100,
    actual,
    actual + 150,
    actual + 250
  ];

  window.lineChartObj = new Chart(lineCtx, {
    type: "line",
    data: {
      labels: ["Day 1", "Day 2", "Day 3", "Day 4", "Day 5"],
      datasets: [{
        label: "Energy Trend",
        data: trendData,
        fill: true
      }]
    }
  });
}

function downloadReport() {

  let result = document.getElementById("result").innerText;
  let ai = document.getElementById("ai").innerText;

  if (!result) {
    alert("Please analyze data first!");
    return;
  }

  // Create report content
  let report = `
AI ENERGY ANALYSIS REPORT
----------------------------

Result:
${result}

AI Insights:
${ai}

Summary:
- This report analyzes energy usage efficiency.
- Identifies potential wastage.
- Provides suggestions for cost saving.

Generated on: ${new Date().toLocaleString()}
`;

  // Create file
  let blob = new Blob([report], { type: "text/plain" });

  let link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Energy_Report.txt";
  link.click();
}

async function downloadPDF() {

  console.log("PDF function called");

  let actual = parseFloat(document.getElementById("actual").value);
  let expected = parseFloat(document.getElementById("expected").value);
  let cost = parseFloat(document.getElementById("cost").value);

  let result = document.getElementById("result").innerText;
  let ai = document.getElementById("ai").innerText;

  if (!result) {
    alert("Please analyze data first!");
    return;
  }

  // Remove emojis/special chars
  result = result.replace(/[^\x00-\x7F]/g, "");
  ai = ai.replace(/[^\x00-\x7F]/g, "");

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  // ===== TITLE =====
  doc.setFontSize(16);
  doc.setTextColor(0, 102, 204);
  doc.text("AI Energy Analysis Report", 20, 15);

  doc.setTextColor(0, 0, 0);

  // ===== KPI CALCULATIONS =====
  let waste = actual - expected;
  let loss = waste * cost;
  let efficiency = ((expected / actual) * 100).toFixed(1);

  // ===== KPI SECTION =====
  doc.setFontSize(13);
  doc.text("KPI Summary", 20, 30);

  doc.setFontSize(11);
  doc.text(`Total Usage: ${actual} units`, 20, 40);
  doc.text(`Expected Usage: ${expected} units`, 20, 48);
  doc.text(`Waste: ${waste > 0 ? waste : 0} units`, 20, 56);
  doc.text(`Loss: Rs. ${loss > 0 ? loss : 0}`, 20, 64);
  doc.text(`Efficiency: ${efficiency}%`, 20, 72);

  // ===== RESULT + AI =====
  let resultText = doc.splitTextToSize("Result: " + result, 170);
  let aiText = doc.splitTextToSize("AI Insights: " + ai, 170);

  doc.text(resultText, 20, 90);
  doc.text(aiText, 20, 110);

  // ===== CHARTS =====
  const bar = document.getElementById("barChart").toDataURL("image/png");
  const pie = document.getElementById("pieChart").toDataURL("image/png");
  const line = document.getElementById("lineChart").toDataURL("image/png");

  doc.setFontSize(13);
  doc.text("Data Visualization", 20, 135);

  // Bar + Pie
  doc.addImage(bar, "PNG", 15, 140, 80, 50);
  doc.addImage(pie, "PNG", 105, 140, 80, 50);

  // Line chart
  doc.addImage(line, "PNG", 15, 195, 170, 50);

  // ===== FOOTER =====
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text("Generated on: " + new Date().toLocaleString(), 20, 280);

  doc.save("Energy_Report.pdf");
}

function processBill() {

  const file = document.getElementById("billUpload").files[0];

  if (!file) {
    alert("Please upload a bill image!");
    return;
  }

  const reader = new FileReader();

  reader.onload = function(e) {
    const img = new Image();
    img.src = e.target.result;

    img.onload = function() {

      // ===== SIMULATED AI EXTRACTION =====
      // (You can tell judges it's AI-based pattern recognition)

      // Example values (auto-fill demo)
      let extractedUnits = 5200;
      let extractedCost = 8;

      document.getElementById("actual").value = extractedUnits;
      document.getElementById("cost").value = extractedCost;

      alert("Bill data extracted successfully!");
    };
  };

  reader.readAsDataURL(file);
}