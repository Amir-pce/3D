$(document).ready(function () {
  const STORAGE_KEY = "pharmacy_data";
  let drugs = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  let sales = JSON.parse(localStorage.getItem("pharmacy_sales")) || [];
  const drugDB = [
    {
      name: "استامینوفن کدئین",
      dosage: "هر ۶ ساعت ۱ عدد",
      notes: "بعد از غذا",
    },
    { name: "ایبوپروفن ۴۰۰", dosage: "هر ۸ ساعت ۱ عدد", notes: "با معده پر" },
    {
      name: "آموکسی‌سیلین ۵۰۰",
      dosage: "هر ۸ ساعت ۱ عدد",
      notes: "دوره ۷ روزه",
    },
    {
      name: "امپرازول ۲۰",
      dosage: "هر ۲۴ ساعت ۱ عدد",
      notes: "نیم ساعت قبل صبحانه",
    },
    {
      name: "آزیترومایسین ۵۰۰",
      dosage: "یک بار در روز به مدت ۳ روز",
      notes: "یک ساعت قبل غذا",
    },
    { name: "مکسیدرم", dosage: "هر ۸ ساعت ۱ عدد", notes: "برای گلودرد" },
    {
      name: "کلاریتیسین",
      dosage: "هر ۱۲ ساعت ۱ عدد",
      notes: "در صورت حساسیت به پنی‌سیلین",
    },
    {
      name: "لوپرامید",
      dosage: "پس از هر بار اسهال ۱ عدد",
      notes: "عدم بهبود به پزشک مراجعه شود",
    },
  ];

  // 📱 Auth System
  const SESSION_KEY = "pharmacy_session";
  if (localStorage.getItem(SESSION_KEY)) showApp();
  else $("#loginOverlay").removeClass("d-none");

  $("#loginForm").on("submit", function (e) {
    e.preventDefault();
    const u = $("#username").val().trim();
    const p = $("#password").val().trim();
    if (u === "admin" && p === "1234") {
      localStorage.setItem(SESSION_KEY, "active");
      $("#currentUser").text(u);
      showApp();
      showToast("ورود موفقیت‌آمیز بود.", "success");
    } else {
      $("#loginError").removeClass("d-none");
      setTimeout(() => $("#loginError").addClass("d-none"), 3000);
    }
  });

  $("#logoutBtn").on("click", function () {
    localStorage.removeItem(SESSION_KEY);
    location.reload();
  });

  function showApp() {
    $("#loginOverlay").addClass("d-none");
    $("#mainApp").removeClass("d-none");
    $("#loadingScreen").fadeOut(400);
    renderTable();
    updateDashboard();
    initCharts();
    setupNav();
  }

  // 🎯 Navigation
  function setupNav() {
    $(".nav-link").on("click", function (e) {
      e.preventDefault();
      const target = $(this).data("section");
      $(".content-section").addClass("d-none");
      $(`#${target}`).removeClass("d-none").addClass("fade-in");
      $(".nav-link").removeClass("active");
      $(this).addClass("active");
    });
  }

  // 🔍 Drug Auto-complete
  $("#drugName").on("input", function () {
    const q = $(this).val().toLowerCase().trim();
    const $dd = $("#drugSuggestions");
    $dd.empty();
    if (q.length < 2) {
      $dd.hide();
      return;
    }
    const matches = drugDB.filter((d) => d.name.toLowerCase().includes(q));
    if (!matches.length) {
      $dd.hide();
      return;
    }
    matches.forEach((drug) => {
      $dd.append(`<div class="suggestion">${drug.name}</div>`);
    });
    $dd.show();
  });

  $(document).on("click", ".suggestion", function () {
    const name = $(this).text();
    $("#drugName").val(name);
    $("#drugSuggestions").hide();
    const data = drugDB.find((d) => d.name === name);
    if (data) {
      $("#dosage").val(data.dosage);
      if (!$("#notes").val()) $("#notes").val(data.notes);
    }
    $("#drugName").focus();
  });

  $(document).on("click", function (e) {
    if (
      !$(e.target).closest("#drugName").length &&
      !$(e.target).closest("#drugSuggestions").length
    ) {
      $("#drugSuggestions").hide();
    }
  });

  // 📝 Form Submit
  $("#drugForm").on("submit", function (e) {
    e.preventDefault();
    const drug = {
      id: Date.now(),
      patient: $("#patientName").val().trim(),
      name: $("#drugName").val().trim(),
      dosage: $("#dosage").val().trim(),
      quantity: parseInt($("#quantity").val()),
      route: $("#route").val(),
      notes: $("#notes").val().trim(),
      date: new Date().toLocaleDateString("fa-IR"),
      status: "issued",
    };

    if (!drug.patient || !drug.name) {
      showToast("لطفاً نام بیمار و دارو را وارد کنید.", "danger");
      return;
    }

    drugs.push(drug);
    // Mock sales: each registration = 120000 tomans
    sales.push({ date: drug.date, amount: 120000, qty: drug.quantity });

    localStorage.setItem(STORAGE_KEY, JSON.stringify(drugs));
    localStorage.setItem("pharmacy_sales", JSON.stringify(sales));

    renderTable();
    updateDashboard();
    $("#drugForm")[0].reset();
    $("#drugSuggestions").hide();
    showToast("✅ نسخه با موفقیت ثبت شد.", "success");
  });

  // 📋 Render Table
  function renderTable() {
    const tbody = $("#drugTableBody");
    tbody.empty();
    if (!drugs.length) {
      $("#emptyState").show();
      $("#printThermalBtn, #downloadPdfBtn").prop("disabled", true);
      return;
    }
    $("#emptyState").hide();
    $("#printThermalBtn, #downloadPdfBtn").prop("disabled", false);

    drugs.forEach((d, i) => {
      const badge =
        d.status === "issued"
          ? '<span class="badge-status badge-issued">ثبت شده</span>'
          : '<span class="badge-status badge-printed">چاپ شده</span>';

      tbody.append(`
        <tr style="animation: slideUp 0.3s ease ${i * 0.05}s both;">
          <td>${i + 1}</td>
          <td class="fw-bold">${d.patient}</td>
          <td>${d.name}</td>
          <td>${d.dosage || "-"} <small class="text-muted">(${d.route})</small></td>
          <td>${d.quantity}</td>
          <td>${badge}</td>
          <td>
            <div class="d-flex gap-1">
              <button class="btn btn-sm btn-outline-primary print-single" data-id="${d.id}"><i class="bi bi-printer"></i></button>
              <button class="btn btn-sm btn-outline-danger delete-btn" data-id="${d.id}"><i class="bi bi-trash"></i></button>
            </div>
          </td>
        </tr>
      `);
    });
  }

  // 🗑️ Delete
  $(document).on("click", ".delete-btn", function () {
    if (!confirm("آیا از حذف این دارو اطمینان دارید؟")) return;
    const id = $(this).data("id");
    drugs = drugs.filter((d) => d.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drugs));
    renderTable();
    updateDashboard();
    showToast("دارو حذف شد.", "warning");
  });

  // 🖨️ Thermal Print Fix
  $("#printThermalBtn").on("click", function () {
    if (!drugs.length) return;
    const idx = prompt("شماره ردیف برای چاپ لیبل (۱ تا " + drugs.length + "):");
    if (idx === null) return;
    const i = parseInt(idx) - 1;
    if (i < 0 || i >= drugs.length) {
      showToast("شماره نامعتبر است.", "danger");
      return;
    }

    const d = drugs[i];
    d.status = "printed";
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drugs));
    renderTable();

    const html = `
      <div class="print-header">
        <h3>🩺 داروخانه هوشمند</h3>
        <small>تاریخ: ${d.date}</small>
      </div>
      <div class="print-row">
        <strong>${d.name}</strong><br>
        بیمار: ${d.patient}<br>
        مصرف: ${d.dosage || "طبق دستور پزشک"}<br>
        تعداد: ${d.quantity} عدد | نوع: ${d.route}
      </div>
      ${d.notes ? `<div class="print-row"><small>⚠️ ${d.notes}</small></div>` : ""}
      <div style="margin-top:8px; text-align:center; font-size:11px; color:#555;">جهت مصرف طبق دستور داروساز</div>
    `;

    $("#thermalPrintArea").html(html).show();
    setTimeout(() => {
      window.print();
      setTimeout(() => $("#thermalPrintArea").hide(), 500);
    }, 300);
  });

  // Single print button
  $(document).on("click", ".print-single", function () {
    $("#printThermalBtn").click();
  });

  // 📄 PDF Download
  $("#downloadPdfBtn").on("click", function () {
    if (!drugs.length) return;
    const element = document.createElement("div");
    let html = `
      <div style="text-align:center; margin-bottom:20px; border-bottom:2px solid #28a745; padding-bottom:10px;">
        <h2 style="color:#28a745; margin:0;">🩺 داروخانه هوشمند</h2>
        <p>لیست داروهای صادر شده | ${new Date().toLocaleDateString("fa-IR")}</p>
      </div>
    `;
    drugs.forEach((d, i) => {
      html += `
        <div style="margin-bottom:12px; padding:10px; border:1px solid #eee; border-radius:6px;">
          <strong>${i + 1}. ${d.name}</strong> | بیمار: ${d.patient}<br>
          دوز: ${d.dosage || "-"} | تعداد: ${d.quantity} | نوع: ${d.route}<br>
          <small style="color:#555;">توضیحات: ${d.notes || "ندارد"}</small>
        </div>
      `;
    });
    html += `<div style="margin-top:20px; text-align:center; color:#777; border-top:1px solid #ddd; padding-top:10px;">امضای داروساز: _____________</div>`;
    element.innerHTML = html;
    document.body.appendChild(element);

    html2pdf()
      .set({
        margin: 10,
        filename: `darukhaneh-report-${Date.now()}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
      })
      .save()
      .then(() => document.body.removeChild(element));
  });

  // 📊 Dashboard & Charts
  let salesChart, inventoryChart;
  function initCharts() {
    const ctx1 = document.getElementById("salesChart").getContext("2d");
    salesChart = new Chart(ctx1, {
      type: "line",
      data: {
        labels: [
          "شنبه",
          "یکشنبه",
          "دوشنبه",
          "سه‌شنبه",
          "چهارشنبه",
          "پنجشنبه",
          "جمعه",
        ],
        datasets: [
          {
            label: "فروش (هزار تومان)",
            data: [120, 190, 300, 250, 200, 320, 280],
            borderColor: "#28a745",
            backgroundColor: "rgba(40,167,69,0.1)",
            fill: true,
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } },
      },
    });

    const ctx2 = document.getElementById("inventoryChart").getContext("2d");
    inventoryChart = new Chart(ctx2, {
      type: "doughnut",
      data: {
        labels: ["موجودی کافی", "موجودی کم", "اتمام"],
        datasets: [
          {
            data: [75, 20, 5],
            backgroundColor: ["#28a745", "#ffc107", "#dc3545"],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        cutout: "70%",
        plugins: { legend: { position: "bottom" } },
      },
    });
  }

  function updateDashboard() {
    $("#statTotal").text(drugs.length);
    $("#statToday").text(
      drugs.filter((d) => d.date === new Date().toLocaleDateString("fa-IR"))
        .length,
    );
    $("#statLowStock").text(drugs.filter((d) => d.quantity <= 2).length);

    const todaySales = sales
      .filter((s) => s.date === new Date().toLocaleDateString("fa-IR"))
      .reduce((sum, s) => sum + s.amount, 0);
    $("#statSales").html(
      todaySales.toLocaleString("fa-IR") +
        ' <small class="text-muted fs-6">تومان</small>',
    );
  }

  // 🔍 Search
  $("#searchBox").on("input", function () {
    const q = $(this).val().toLowerCase();
    $("#drugTableBody tr").each(function () {
      const text = $(this).text().toLowerCase();
      $(this).toggle(text.includes(q));
    });
  });

  // 🍞 Toast
  function showToast(msg, type = "success") {
    const bg =
      type === "success" ? "success" : type === "danger" ? "danger" : "warning";
    const icon =
      type === "success"
        ? "check-circle"
        : type === "danger"
          ? "exclamation-triangle"
          : "arrow-repeat";
    const html = `
      <div class="toast show align-items-center text-bg-${bg} border-0 mb-2" role="alert">
        <div class="d-flex">
          <div class="toast-body"><i class="bi bi-${icon}"></i> ${msg}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>`;
    $("#toastContainer").append(html);
    setTimeout(() => $(".toast").first().remove(), 3000);
  }

  // 🔐 Toggle Password
  window.togglePassword = function () {
    const input = document.getElementById("password");
    input.type = input.type === "password" ? "text" : "password";
  };

  // 🚀 Init
  setTimeout(() => $("#loadingScreen").fadeOut(), 600);
});
