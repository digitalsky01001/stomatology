<?php
header('Content-Type: application/json');

// Configuration
$logFile = __DIR__ . '/../leads.jsonl'; // Storing leads in the root/leads.jsonl
$emailNotification = false; // Set to true to enable email sending
$adminEmail = 'admin@smiledent-example.com';

// Response helper
function jsonResponse($success, $message, $data = []) {
    echo json_encode(['success' => $success, 'message' => $message, 'data' => $data]);
    exit;
}

// 1. Rate Limiting (Simple IP based)
session_start();
$ip = $_SERVER['REMOTE_ADDR'];
$rateLimitTime = 60; // seconds
if (isset($_SESSION['last_submit_time']) && (time() - $_SESSION['last_submit_time'] < $rateLimitTime)) {
    jsonResponse(false, 'Пожалуйста, подождите перед следующей отправкой.');
}

// 2. Main Logic
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    // Honeypot check (hidden field that should be empty)
    if (!empty($input['website_check'])) {
        // Silent fail for bots
        jsonResponse(true, 'Заявка отправлена');
    }

    // 3. Validation & Sanitization
    $name = trim(filter_var($input['name'] ?? '', FILTER_SANITIZE_STRING));
    $phone = trim(filter_var($input['phone'] ?? '', FILTER_SANITIZE_STRING));
    $service = trim(filter_var($input['service'] ?? '', FILTER_SANITIZE_STRING));
    $comment = trim(filter_var($input['comment'] ?? '', FILTER_SANITIZE_STRING));
    $agreement = isset($input['agreement']) ? (bool)$input['agreement'] : false;

    $errors = [];

    if (mb_strlen($name) < 2) {
        $errors[] = 'Введите корректное имя';
    }
    // Simple phone validation (check for at least 10 digits)
    if (preg_match('/^\d{10,15}$/', preg_replace('/\D/', '', $phone)) === 0) {
        $errors[] = 'Введите корректный номер телефона';
    }
    if (!$agreement) {
        $errors[] = 'Необходимо согласие с политикой конфиденциальности';
    }

    if (!empty($errors)) {
        jsonResponse(false, implode(', ', $errors));
    }

    // 4. Save to File
    $leadData = [
        'id' => uniqid('lead_'),
        'date' => date('Y-m-d H:i:s'),
        'ip' => $ip,
        'name' => $name,
        'phone' => $phone,
        'service' => $service,
        'comment' => $comment
    ];

    try {
        if (!file_exists($logFile)) {
            touch($logFile);
        }
        file_put_contents($logFile, json_encode($leadData, JSON_UNESCAPED_UNICODE) . PHP_EOL, FILE_APPEND | LOCK_EX);
    } catch (Exception $e) {
        // Log error internally, but show generic error to user
        error_log("Failed to write lead: " . $e->getMessage());
        jsonResponse(false, 'Ошибка сервера при сохранении заявки.');
    }

    // 5. Email Notification (Optional)
    if ($emailNotification) {
        $subject = "Новая заявка: SmileDent";
        $message = "Имя: $name\nТелефон: $phone\nУслуга: $service\nКомментарий: $comment";
        $headers = "From: noreply@smiledent-example.com";
        // mail($adminEmail, $subject, $message, $headers); // Commented out to prevent accidental sending
    }

    // Success
    $_SESSION['last_submit_time'] = time();
    jsonResponse(true, 'Спасибо! Ваша заявка принята. Мы перезвоним вам в ближайшее время.', ['id' => $leadData['id']]);

} else {
    jsonResponse(false, 'Неверный метод запроса.');
}
?>
