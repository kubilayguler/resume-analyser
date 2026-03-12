<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Str;
use PhpOffice\PhpWord\IOFactory;
use Smalot\PdfParser\Parser as PdfParser;

class FileService
{
    /**
     * Dosyayı private storage'a kaydet, metin çıkar, metadata döndür.
     *
     * @return array{path: string, original_filename: string, mime_type: string, text: string}
     */
    public function storeAndExtract(UploadedFile $file, int $userId): array
    {
        $originalName = $file->getClientOriginalName();
        $extension    = strtolower($file->getClientOriginalExtension());
        $mime         = $file->getMimeType() ?? 'application/octet-stream';

        // UUID tabanlı güvenli dosya adı
        $storedName = Str::uuid() . '_' . Str::slug(
            pathinfo($originalName, PATHINFO_FILENAME)
        ) . '.' . $extension;

        $relativePath = "resumes/{$userId}/{$storedName}";

        // private storage'a kaydet (public değil — indirme için controller kullanılacak)
        $file->storeAs("resumes/{$userId}", $storedName, 'private');

        // Metin çıkarma
        $text = $this->extractText($file->getRealPath(), $extension);

        return [
            'path'              => $relativePath,
            'original_filename' => $originalName,
            'mime_type'         => $mime,
            'text'              => $text,
        ];
    }

    /**
     * Dosyayı fiziksel olarak sil.
     */
    public function delete(string $relativePath): void
    {
        \Illuminate\Support\Facades\Storage::disk('private')->delete($relativePath);
    }

    /**
     * PDF veya DOCX dosyasından metin çıkar.
     */
    public function extractText(string $absolutePath, string $extension): string
    {
        try {
            if ($extension === 'pdf') {
                return $this->extractFromPdf($absolutePath);
            }

            if (in_array($extension, ['docx', 'doc'])) {
                return $this->extractFromDocx($absolutePath);
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::warning("Text extraction failed for {$absolutePath}: " . $e->getMessage());
        }

        return '';
    }

    // -------------------------------------------------------------------------

    private function extractFromPdf(string $path): string
    {
        $parser   = new PdfParser();
        $pdf      = $parser->parseFile($path);
        $text     = $pdf->getText();

        // NULL byte temizle (PostgreSQL uyumu)
        return str_replace("\x00", '', $text);
    }

    private function extractFromDocx(string $path): string
    {
        $phpWord   = IOFactory::load($path);
        $fragments = [];

        foreach ($phpWord->getSections() as $section) {
            foreach ($section->getElements() as $element) {
                if (method_exists($element, 'getText')) {
                    $t = $element->getText();
                    if (is_string($t) && trim($t) !== '') {
                        $fragments[] = trim($t);
                    }
                }
            }
        }

        return str_replace("\x00", '', implode("\n", $fragments));
    }
}
