<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php';

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    header('Content-Type: application/json; charset=utf-8');

    // 1. Spam check: If the hidden honeypot field is filled, stop silently
    if (!empty($_POST['empresa_url'])) {
        exit;
    }

    // 2. Sanitize and validate inputs
    $nome     = htmlspecialchars(trim($_POST['nome'] ?? ''));
    $empresa  = htmlspecialchars(trim($_POST['empresa'] ?? ''));
    $email    = filter_var(trim($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL);
    $website  = htmlspecialchars(trim($_POST['website'] ?? ''));
    $telefone = htmlspecialchars(trim($_POST['telefone'] ?? ''));
    $motivos  = array_filter(array_map(
        'htmlspecialchars',
        array_map('trim', (array) ($_POST['motivo'] ?? []))
    ));

    if (!$nome || !$empresa || !$email) {
        http_response_code(400);
        echo json_encode(['success' => false, 'error' => 'missing_fields']);
        exit;
    }

    // 3. Configure and send via SMTP
    $mail = new PHPMailer(true);

    try {
        $mail->isSMTP();
        $mail->Host       = 'smtp.gmail.com'; // e.g., smtp.gmail.com
        $mail->SMTPAuth   = true;
        $mail->Username   = 'tiago@doismeios.com';
        $mail->Password   = 'vvua pmcl laps iqcl';
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port       = 587;

        // IMPORTANT: 'setFrom' must match your authenticated SMTP domain
        $mail->setFrom('tiago@doismeios.com', 'Contacto | ADN Landing');
        $mail->addAddress('tiago@doismeios.com');
        
        // Put the user's email in Reply-To so hitting "Reply" goes to them
        $mail->addReplyTo($email, $nome);

        $mail->Subject = "Contacto | ADN Landing";
        $mail->CharSet = 'UTF-8';

        $linhas = [
            "Nome: $nome",
            "Empresa: $empresa",
            "Email: $email",
        ];
        if ($website)  $linhas[] = "Website: $website";
        if ($telefone) $linhas[] = "Telefone: $telefone";
        $linhas[] = "O que está a motivar este contacto: " . ($motivos ? implode(', ', $motivos) : '—');

        $mail->Body = implode("\n", $linhas);

        $mail->send();
        echo json_encode(['success' => true]);
    } catch (Exception $e) {
        error_log($e->getMessage());
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => 'send_failed']);
    }
}
