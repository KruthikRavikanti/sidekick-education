"""What a family is told about work that is still being read, or that could not be read.

The database keeps a short code for why an upload stopped. Each code gets its own sentence here: what happened, and
what to do next. Trying again is offered only when it can help: the same blurry photo stays blurry."""

PAGE = 'We couldn’t read this page. Take a new photo in bright light, with the whole page flat and in view.'
NO_PROBLEMS = 'We couldn’t find any problems on this page. Is it the right one? If it is, take the photo again with the whole page in view.'
PHOTO = 'This photo didn’t open. Try taking a new one.'
PDF = 'This PDF didn’t open. Try a photo of the page instead.'
TOO_BIG = 'This file is too big. Send fewer pages at a time, or take a photo.'
GONE = 'We don’t have this file any more. Please upload it again.'
OURS = 'Something went wrong on our end. Your page is fine. You can tap Try again now, or come back to it later.'
OURS_CHECKING = 'We read this page, but something went wrong on our end while we checked the answers. You can tap Try again now, or come back to it later.'
OURS_RETRYING = 'Something went wrong on our end. We’re trying again by ourselves, so you don’t need to do anything.'

# These stop a page because of us or of a service we use, never because of the family's file.
OURS_TO_FIX = {'processing_failed', 'provider_unavailable', 'provider_timeout', 'configuration_error'}

# Another try reads the very same file, so for these it would only end the same way.
NEEDS_NEW_FILE = {
    'unreadable_page': PAGE, 'no_questions': NO_PROBLEMS,
    'no_problems_in_pdf': 'We couldn’t find any problems in this PDF. Check that it’s the right one, or take a photo of the page.',
    'invalid_image': PHOTO, 'empty_file': PHOTO,
    'invalid_pdf': PDF, 'pdf_timeout': PDF,
    'encrypted_pdf': 'This PDF is locked with a password. Unlock it first, or take a photo of the page.',
    'pdf_page_limit': TOO_BIG, 'pdf_pixel_limit': TOO_BIG, 'file_too_large': TOO_BIG,
    'unsupported_file': 'Sidekick can’t read this kind of file. Try a photo or a PDF.',
    'file_not_found': GONE, 'invalid_file_reference': GONE,
}
TRY_AGAIN = {
    'invalid_extraction': 'We couldn’t finish reading this page. Tap Try again. If that doesn’t work, take a new photo in brighter light.',
    'daily_usage_limit': 'Your family has used all of today’s reading. Come back tomorrow and tap Try again.',
}


def upload_status(row, job_status=None):
    """`working`: something is still going on, so look again soon. `error`: what to say, or None."""
    code = row['error_code']
    if row['state'] in ('pending', 'processing'):
        # A demo page is read but never checked, and stays like that.
        return {'working': not (row['source'] == 'fixture' and row['stage'] == 'analysis_pending'), 'error': None}
    if row['state'] != 'failed':
        return {'working': False, 'error': None}
    if job_status in ('queued', 'running'):
        return {'working': True, 'error': {'code': code or 'processing_failed', 'message': OURS_RETRYING, 'canRetry': False}}
    if code in NEEDS_NEW_FILE:
        return {'working': False, 'error': {'code': code, 'message': NEEDS_NEW_FILE[code], 'canRetry': False}}
    message = TRY_AGAIN.get(code) or (OURS_CHECKING if row['extraction_json'] else OURS)
    return {'working': False, 'error': {'code': code or 'processing_failed', 'message': message, 'canRetry': True}}
