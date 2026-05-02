⛪ Diocesan Registry System (Spain)
A comprehensive management platform built with Laravel and AdminLTE, designed to digitize and streamline the administrative processes of a Spanish Bishopric. This system centralizes the registry of sacraments and official ecclesiastical documentation.

🌟 Business Value
This application replaces manual ledger entries with a secure, searchable, and efficient digital database, ensuring:

Data Integrity: Secure storage of historical sacramental records.

Process Automation: Instant generation of official certificates (Baptism, Marriage, etc.).

Administrative Efficiency: Reduces the time spent on manual searches and archival tasks.

🛠️ Tech Stack
Backend: Laravel (PHP 8.x)

Frontend UI: AdminLTE 3 (Bootstrap 4)

Database: MySQL

Document Generation: DomPDF (for official certificate exports)

Tools: Composer, NPM, Laravel Mix

🚀 Key Features
Sacramental Records Management: Full CRUD for:

Baptisms: Including parentage, godparents, and parish details.

Confirmations: Tracking dates and officiating ministers.

Marriages: Managing legal and religious requirements.

Deaths: Historical archival of parish records.

Automated Certificate Issuance: One-click PDF generation for official church certificates with standardized Spanish ecclesiastical formats.

Advanced Search & Filters: Locate records by date range, names, or specific parishes within the diocese.

Role-Based Access Control (RBAC): Distinct permissions for Administrators, Diocesan Secretaries, and Parish Priests.

Digital Archive: Support for attaching scanned copies of original physical documents.

📦 Installation & Setup
Clone the repository:

Bash
git clone https://github.com/tu-usuario/bishopric-spain.git
cd bishopric-spain
Install dependencies:

Bash
composer install
npm install && npm run dev
Environment Setup:

Bash
cp .env.example .env
php artisan key:generate
(Configure your database settings in the .env file).

Database Migration & Seeding:

Bash
php artisan migrate --seed
Run the application:

Bash
php artisan serve
