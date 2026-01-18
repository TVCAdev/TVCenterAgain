import { OAuth2Client } from "google-auth-library";
export async function authOAuth(headAuth, headClientID) {
    // get access token
    if (!headAuth) {
        return 'authorization header missing';
    }
    const [bearer, access_token] = headAuth.split(' ');
    if (!bearer || bearer !== 'Bearer' || !access_token) {
        return 'Invalid token format';
    }
    // get client_id
    if (!headClientID) {
        return 'x-client_id header missing';
    }
    // googleにaccess_tokenの認可を確認する
    try {
        console.log(`access_token: ${access_token}`);
        console.log(`client_id: ${headClientID}`);
        const authClient = new OAuth2Client(headClientID);
        const tokeninfo = await authClient.getTokenInfo(access_token);
        // tokeninfo.audでクライアントIDを確認可能
        if (tokeninfo.aud !== headClientID) {
            return 'Token is not for this application';
        }
    }
    catch (error) {
        console.error('Token verification error:', error);
        return 'Token verification error';
    }
    return 'success';
}
