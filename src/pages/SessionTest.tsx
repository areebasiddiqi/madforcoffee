import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

const SessionTest = () => {
  const { user } = useAuth();
  const [sessionInfo, setSessionInfo] = useState<any>(null);
  const [testResult, setTestResult] = useState<string>('');

  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    const { data: { session }, error } = await supabase.auth.getSession();
    
    setSessionInfo({
      contextUser: user?.id || 'None',
      contextEmail: user?.email || 'None',
      sessionExists: !!session,
      sessionUserId: session?.user?.id || 'None',
      sessionEmail: session?.user?.email || 'None',
      hasAccessToken: !!session?.access_token,
      tokenPreview: session?.access_token?.substring(0, 30) || 'None',
      error: error?.message || 'None'
    });
  };

  const testEdgeFunction = async () => {
    setTestResult('Testing...');
    
    const { data: { session } } = await supabase.auth.getSession();
    
    console.log('=== EDGE FUNCTION TEST ===');
    console.log('Session exists:', !!session);
    console.log('Access token:', session?.access_token?.substring(0, 30));
    
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: {
          cartItems: [{ id: 'test', name: 'Test', price: 10, quantity: 1 }],
          customerInfo: {
            name: 'Test User',
            email: 'test@test.com',
            phone: '1234567890',
            address: 'Test Address'
          }
        },
        headers: session ? {
          Authorization: `Bearer ${session.access_token}`
        } : {}
      });

      if (error) {
        setTestResult(`Error: ${error.message}`);
      } else {
        setTestResult('Success! Check Edge Function logs for auth header.');
      }
    } catch (err: any) {
      setTestResult(`Exception: ${err.message}`);
    }
  };

  return (
    <div className="container mx-auto p-8">
      <Card>
        <CardHeader>
          <CardTitle>Session Debug Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-bold mb-2">Auth Context:</h3>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
              {JSON.stringify({
                user: user?.id || 'None',
                email: user?.email || 'None'
              }, null, 2)}
            </pre>
          </div>

          <div>
            <h3 className="font-bold mb-2">Session Info:</h3>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(sessionInfo, null, 2)}
            </pre>
          </div>

          <div>
            <h3 className="font-bold mb-2">LocalStorage:</h3>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
              {Object.keys(localStorage)
                .filter(k => k.includes('auth'))
                .map(k => `${k}: Present`)
                .join('\n') || 'No auth keys found'}
            </pre>
          </div>

          <div className="space-y-2">
            <Button onClick={checkSession} variant="outline">
              Refresh Session Info
            </Button>
            <Button onClick={testEdgeFunction} variant="chocolate" className="ml-2">
              Test Edge Function Call
            </Button>
          </div>

          {testResult && (
            <div>
              <h3 className="font-bold mb-2">Test Result:</h3>
              <pre className="bg-gray-100 p-4 rounded text-sm">
                {testResult}
              </pre>
            </div>
          )}

          <div className="border-t pt-4 mt-4">
            <h3 className="font-bold mb-2">Instructions:</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Check if "Session Info" shows sessionExists: true</li>
              <li>Check if hasAccessToken: true</li>
              <li>Click "Test Edge Function Call"</li>
              <li>Check Edge Function logs: <code className="bg-gray-200 px-1">supabase functions logs create-checkout-session --tail</code></li>
              <li>Look for "Authorization header present: true"</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SessionTest;
