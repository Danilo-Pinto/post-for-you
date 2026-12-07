<?php
// Database connection settings.
// This file is a TEMPLATE with placeholders only — never commit real
// credentials to Git. Fill in your own values locally or on the server
// (e.g. in the InfinityFree File Manager editor), for example:
//   $databaseHost     = 'your_database_host';
//   $databaseName     = 'your_database_name';
//   $databaseUsername = 'your_database_user';
//   $databasePassword = 'your_database_password';
$databaseHost = 'YOUR_DB_HOST';
$databaseName = 'YOUR_DB_NAME';
$databaseUsername = 'YOUR_DB_USER';
$databasePassword = 'YOUR_DB_PASSWORD';

$mysqli = mysqli_connect($databaseHost, $databaseUsername, $databasePassword, $databaseName);

?>
