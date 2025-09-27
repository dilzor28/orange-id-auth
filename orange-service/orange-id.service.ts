import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from 'environment/environment';
import { ProtocolUtils } from 'app/core/utils/protocol.utils';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';

export interface OrangeIdUser {
    id: string;
    email: string;
    name: string;
    displayName: string;
    bio?: string;
    picture?: string;
    banner?: string;
    ethAddress?: string;
    provider: string;
    createdAt: string;
}

export interface OrangeIdConfig {
    baseUrl: string;
    authCallbackUrl: string;
    tenantId: string;
    subscriptionKey: string;
    walletConnectId?: string;
}

export interface OrangeIdAuthOptions {
    enableWalletConnect?: boolean;
    enableAppleLogin?: boolean;
    enableGoogleLogin?: boolean;
    enableEmailLogin?: boolean;
}

@Injectable({
    providedIn: 'root',
})
export class OrangeIdService {
    private readonly _httpClient = inject(HttpClient);
    private readonly _config: OrangeIdConfig = ProtocolUtils.getAdaptedEnvironment().orangeId;

    private readonly _isLoggedInSubject = new BehaviorSubject<boolean>(false);
    private readonly _userSubject = new BehaviorSubject<OrangeIdUser | null>(
        null
    );

    public readonly isLoggedIn$ = this._isLoggedInSubject.asObservable();
    public readonly user$ = this._userSubject.asObservable();

    constructor() {
        this._initializeAuthState();
    }

    /**
     * Get the current user
     */
    get user(): OrangeIdUser | null {
        return this._userSubject.value;
    }

    /**
     * Check if user is logged in
     */
    get isLoggedIn(): boolean {
        return this._isLoggedInSubject.value;
    }

    /**
     * Get the Orange ID configuration
     */
    get config(): OrangeIdConfig {
        return this._config;
    }

    /**
     * Initialize the Orange ID authentication flow
     * This redirects directly to the Orange ID authentication URL
     */
    initializeWidget(options: OrangeIdAuthOptions = {}, isSignUp: boolean = false): Promise<{ token: string; refreshToken: string }> {
        return this.initializeWidgetWithConfig(options, isSignUp, this._config);
    }

    /**
     * Initialize the Orange ID authentication flow with custom configuration
     * This redirects directly to the Orange ID authentication URL
     */
    initializeWidgetWithConfig(options: OrangeIdAuthOptions = {}, isSignUp: boolean = false, config: OrangeIdConfig): Promise<{ token: string; refreshToken: string }> {
        return new Promise((resolve, reject) => {
            // For email authentication, we need to handle it differently
            if (options.enableEmailLogin) {
                reject(new Error('Email authentication requires form submission. Use authenticateWithEmail() method instead.'));
                return;
            }

            // Build the authentication URL with custom config
            const authUrl = this._buildAuthUrlWithConfig(options, isSignUp, config);
            
            // Store the resolve/reject functions to handle callback
            (window as any).__orangeIdAuthResolve = resolve;
            (window as any).__orangeIdAuthReject = reject;
            
            // Redirect to Orange ID authentication
            window.location.href = authUrl;
        });
    }

    /**
     * Authenticate with email and password
     */
    authenticateWithEmail(email: string, password: string, isSignUp: boolean = false): Observable<{ token: string; refreshToken: string }> {
        const payload = {
            email: email,
            password: password,
            isSignup: isSignUp
        };

        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': this._config.subscriptionKey,
        });

        // Call our backend endpoint instead of Orange ID directly
        return this._httpClient
            .post<{ access_token: string; token_type: string; user: any }>('/api/v1/auth/email/login', payload, { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) })
            .pipe(
                map((response) => {
                    // Convert backend response to expected format
                    return {
                        token: response.access_token,
                        refreshToken: response.access_token // Use same token for refresh for now
                    };
                }),
                tap((response) => {
                    // Store tokens
                    localStorage.setItem('orangeIdToken', response.token);
                    localStorage.setItem('orangeIdRefreshToken', response.refreshToken);

                    // For email auth, we don't have a JWT to decode, so we'll set a basic user
                    // The actual user data will be handled by the auth service
                    this._isLoggedInSubject.next(true);
                }),
                catchError((error) => {
                    console.error('Email authentication failed:', error);
                    return throwError(() => new Error('Email authentication failed. Please check your credentials.'));
                })
            );
    }

    /**
     * Build authentication URL for direct redirect
     */
    private _buildAuthUrl(options: OrangeIdAuthOptions, isSignUp: boolean = false): string {
        return this._buildAuthUrlWithConfig(options, isSignUp, this._config);
    }

    /**
     * Build authentication URL for direct redirect with custom configuration
     */
    private _buildAuthUrlWithConfig(options: OrangeIdAuthOptions, isSignUp: boolean = false, config: OrangeIdConfig): string {
        const params = new URLSearchParams({
            state: config.authCallbackUrl,
            tenantId: config.tenantId,
            subscriptionKey: config.subscriptionKey,
        });

        // Add signup parameter if this is a sign-up flow
        if (isSignUp) {
            params.set('signup', 'true');
        }

        // Determine the correct endpoint based on enabled options
        let endpoint = '/api/v1/auth/google'; // default to Google
        
        if (options.enableAppleLogin) {
            endpoint = '/api/v1/auth/apple';
        } else if (options.enableEmailLogin) {
            // For email login, we'll handle it differently (form submission)
            // This will be handled in the component, not via redirect
            endpoint = '/api/v1/auth/email/login';
        } else if (options.enableGoogleLogin) {
            endpoint = '/api/v1/auth/google';
        }

        return `${config.baseUrl}${endpoint}?${params.toString()}`;
    }

    /**
     * Handle authentication callback from Orange ID
     * This method should be called from the callback component
     */
    handleAuthCallback(): Observable<boolean> {
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');
        const refreshToken = urlParams.get('refreshToken');
        const error = urlParams.get('error');

        if (error) {
            const resolve = (window as any).__orangeIdAuthResolve;
            const reject = (window as any).__orangeIdAuthReject;
            if (reject) {
                reject(new Error(error));
            }
            return of(false);
        }

        if (token && refreshToken) {
            return this.loginCallback(token, refreshToken);
        }

        // If no direct tokens, check for stored tokens
        const storedToken = this.getToken();
        const storedRefreshToken = this.getRefreshToken();
        
        if (storedToken && storedRefreshToken && this.hasValidToken()) {
            return of(true);
        }

        return of(false);
    }

    /**
     * Handle login callback with token and refresh token
     */
    loginCallback(token: string, refreshToken: string): Observable<boolean> {
        // Store tokens
        localStorage.setItem('orangeIdToken', token);
        localStorage.setItem('orangeIdRefreshToken', refreshToken);

        try {
            // Decode JWT token to get user info
            const user = this.decodeJwtToken(token);
            if (user) {
                this._userSubject.next(user);
                this._isLoggedInSubject.next(true);
                return of(true);
            } else {
                console.error('Failed to decode JWT token');
                this.signOut();
                return of(false);
            }
        } catch (error) {
            console.error('Login callback failed:', error);
            this.signOut();
            return of(false);
        }
    }

    /**
     * Decode JWT token to extract user information
     */
    private decodeJwtToken(token: string): OrangeIdUser | null {
        try {
            const parts = token.split('.');
            if (parts.length !== 3) {
                return null;
            }

            const payload = JSON.parse(atob(parts[1]));
            
            // Map the JWT payload to OrangeIdUser interface
            const user: OrangeIdUser = {
                id: payload.sub || payload.entityId,
                email: payload.email,
                name: payload.name || payload.displayName || payload.email,
                displayName: payload.displayName || payload.name || payload.email,
                bio: payload.bio || '',
                picture: payload.picture || payload.avatar,
                banner: payload.banner || '',
                ethAddress: payload.ethAddress,
                provider: payload.provider || 'google',
                createdAt: payload.createdAt || new Date().toISOString(),
            };

            return user;
        } catch (error) {
            console.error('Failed to decode JWT token:', error);
            return null;
        }
    }

    /**
     * Verify token with Orange ID API
     */
    verifyToken(token: string): Observable<OrangeIdUser> {
        const headers = new HttpHeaders({
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        });

        return this._httpClient
            .get<OrangeIdUser>(`${this._config.baseUrl}/api/v1/auth/user`, {
                headers,
            })
            .pipe(
                catchError((error) => {
                    console.error('Token verification failed:', error);
                    return throwError(() => new Error('Invalid token'));
                })
            );
    }

    /**
     * Sign out the user
     */
    signOut(): Observable<boolean> {
        // Clear tokens
        localStorage.removeItem('orangeIdToken');
        localStorage.removeItem('orangeIdRefreshToken');

        // Update state
        this._userSubject.next(null);
        this._isLoggedInSubject.next(false);

        return of(true);
    }

    /**
     * Get stored token
     */
    getToken(): string | null {
        return localStorage.getItem('orangeIdToken');
    }

    /**
     * Get stored refresh token
     */
    getRefreshToken(): string | null {
        return localStorage.getItem('orangeIdRefreshToken');
    }

    /**
     * Check if token exists and is valid
     */
    hasValidToken(): boolean {
        const token = this.getToken();
        if (!token) {
            return false;
        }

        try {
            // Basic JWT validation - check if it has 3 parts
            const parts = token.split('.');
            if (parts.length !== 3) {
                return false;
            }

            // Decode payload to check expiration
            const payload = JSON.parse(atob(parts[1]));
            const currentTime = Math.floor(Date.now() / 1000);

            return payload.exp > currentTime;
        } catch (error) {
            console.error('Token validation error:', error);
            return false;
        }
    }

    /**
     * Initialize authentication state on service startup
     */
    private _initializeAuthState(): void {
        if (this.hasValidToken()) {
            const token = this.getToken()!;
            const user = this.decodeJwtToken(token);
            if (user) {
                this._userSubject.next(user);
                this._isLoggedInSubject.next(true);
            } else {
                // Token is invalid, clear it
                this.signOut();
            }
        }
    }

    /**
     * Create authentication payload for Orange ID
     */
    createAuthPayload(isSignUp: boolean = false): any {
        return this.createAuthPayloadWithConfig(isSignUp, this._config);
    }

    /**
     * Create authentication payload for Orange ID with custom configuration
     */
    createAuthPayloadWithConfig(isSignUp: boolean = false, config: OrangeIdConfig): any {
        const payload = {
            tenantId: config.tenantId,
            callbackUrl: config.authCallbackUrl,
            subscriptionKey: config.subscriptionKey,
        };

        // Add signup parameter if this is a sign-up flow
        if (isSignUp) {
            payload['signup'] = true;
        }

        return payload;
    }

    /**
     * Initiate Orange ID authentication via POST request
     */
    initiateAuth(isSignUp: boolean = false): Observable<any> {
        return this.initiateAuthWithConfig(isSignUp, this._config);
    }

    /**
     * Initiate Orange ID authentication via POST request with custom configuration
     */
    initiateAuthWithConfig(isSignUp: boolean = false, config: OrangeIdConfig): Observable<any> {
        const payload = this.createAuthPayloadWithConfig(isSignUp, config);
        const headers = new HttpHeaders({
            'Content-Type': 'application/json',
            'Ocp-Apim-Subscription-Key': config.subscriptionKey,
        });

        return this._httpClient
            .post(`${config.baseUrl}`, payload, { headers })
            .pipe(
                catchError((error) => {
                    console.error('Authentication initiation failed:', error);
                    return throwError(
                        () => new Error('Failed to initiate authentication')
                    );
                })
            );
    }

    /**
     * Redirect to Orange ID authentication (legacy method for backward compatibility)
     */
    redirectToAuth(isSignUp: boolean = false): void {
        this.redirectToAuthWithConfig(isSignUp, this._config);
    }

    /**
     * Redirect to Orange ID authentication with custom configuration
     */
    redirectToAuthWithConfig(isSignUp: boolean = false, config: OrangeIdConfig): void {
        // For now, keep the redirect approach but use the new payload method
        const payload = this.createAuthPayloadWithConfig(isSignUp, config);
        const params = new URLSearchParams();

        Object.keys(payload).forEach((key) => {
            params.set(key, payload[key].toString());
        });

        const authUrl = `${config.baseUrl}?${params.toString()}`;
        window.location.href = authUrl;
    }
}
