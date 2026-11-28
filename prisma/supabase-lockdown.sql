-- Run in the fresh Supabase demo project's SQL Editor
-- after creating the Prisma schema.

-- Restricts direct browser/Data API access.
-- Prisma connects as the database owner.

DO $$
DECLARE
    t text;
BEGIN
    FOREACH t IN ARRAY ARRAY[
        'User',
        'BankAccount',
        'Transaction',
        'TransactionEntry',
        'BankingRequest',
        'Loan',
        'Installment',
        'LoanNote',
        'AuditLog',
        'PinAttempt'
    ]
    LOOP
        IF to_regclass(format('public.%I', t)) IS NOT NULL THEN
            EXECUTE format(
                'ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',
                t
            );

            EXECUTE format(
                'REVOKE ALL ON TABLE public.%I FROM PUBLIC, anon, authenticated',
                t
            );
        END IF;
    END LOOP;
END $$;